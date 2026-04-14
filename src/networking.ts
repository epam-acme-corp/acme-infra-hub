import * as network from "@pulumi/azure-native/network";
import { hubCidr, naming, tags } from "./config";
import { resourceGroup } from "./resourceGroup";

const sharedServicesNsg = new network.NetworkSecurityGroup("nsg-shared-services", {
  networkSecurityGroupName: `nsg-acme-hub-shared-services`,
  resourceGroupName: resourceGroup.name,
  securityRules: [
    {
      name: "AllowHttpsOut",
      access: "Allow",
      direction: "Outbound",
      protocol: "Tcp",
      priority: 100,
      sourceAddressPrefix: "*",
      sourcePortRange: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "443",
    },
  ],
  tags,
});

export const hubVnet = new network.VirtualNetwork(naming.vnet, {
  virtualNetworkName: naming.vnet,
  resourceGroupName: resourceGroup.name,
  addressSpace: {
    addressPrefixes: [hubCidr],
  },
  tags,
});

export const firewallSubnet = new network.Subnet("snet-azure-firewall", {
  subnetName: "AzureFirewallSubnet",
  virtualNetworkName: hubVnet.name,
  resourceGroupName: resourceGroup.name,
  addressPrefix: "10.0.1.0/24",
});

export const bastionSubnet = new network.Subnet("snet-azure-bastion", {
  subnetName: "AzureBastionSubnet",
  virtualNetworkName: hubVnet.name,
  resourceGroupName: resourceGroup.name,
  addressPrefix: "10.0.2.0/24",
});

export const gatewaySubnet = new network.Subnet("snet-gateway", {
  subnetName: "GatewaySubnet",
  virtualNetworkName: hubVnet.name,
  resourceGroupName: resourceGroup.name,
  addressPrefix: "10.0.3.0/24",
});

export const sharedServicesSubnet = new network.Subnet("snet-shared-services", {
  subnetName: "snet-shared-services",
  virtualNetworkName: hubVnet.name,
  resourceGroupName: resourceGroup.name,
  addressPrefix: "10.0.4.0/24",
  networkSecurityGroup: {
    id: sharedServicesNsg.id,
  },
});
