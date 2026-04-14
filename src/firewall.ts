import * as network from "@pulumi/azure-native/network";
import { naming, tags } from "./config";
import { resourceGroup } from "./resourceGroup";
import { firewallSubnet } from "./networking";
import { firewallRuleCollections } from "./firewallRules";

export const firewallPublicIp = new network.PublicIPAddress("pip-firewall", {
  publicIpAddressName: `pip-${naming.firewall}`,
  resourceGroupName: resourceGroup.name,
  publicIPAllocationMethod: "Static",
  sku: {
    name: "Standard",
  },
  tags,
});

export const firewallPolicy = new network.FirewallPolicy(naming.firewallPolicy, {
  firewallPolicyName: naming.firewallPolicy,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  sku: {
    tier: "Premium",
  },
  threatIntelMode: "Alert",
  tags,
});

export const firewallPolicyRuleCollectionGroup = new network.FirewallPolicyRuleCollectionGroup(naming.firewallPolicyRc, {
  firewallPolicyName: firewallPolicy.name,
  resourceGroupName: resourceGroup.name,
  priority: 100,
  ruleCollectionGroupName: naming.firewallPolicyRc,
  ruleCollections: firewallRuleCollections,
});

export const firewall = new network.AzureFirewall(naming.firewall, {
  azureFirewallName: naming.firewall,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  firewallPolicy: {
    id: firewallPolicy.id,
  },
  sku: {
    name: "AZFW_VNet",
    tier: "Premium",
  },
  ipConfigurations: [
    {
      name: "azureFirewallIpConfig",
      subnet: { id: firewallSubnet.id },
      publicIPAddress: { id: firewallPublicIp.id },
    },
  ],
  tags,
});
