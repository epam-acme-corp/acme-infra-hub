import { acr } from "./acr";
import { bastion } from "./bastion";
import { firewall, firewallPolicy, firewallPolicyRuleCollectionGroup } from "./firewall";
import { privateDnsZoneIds } from "./dns";
import { keyVault } from "./keyVault";
import { createDiagnostics, logAnalytics, managedGrafana, monitorWorkspace } from "./monitoring";
import { hubVnet } from "./networking";
import { getHubOutputs } from "./outputs";
import { resourceGroup } from "./resourceGroup";

createDiagnostics("diag-hub-vnet", hubVnet.id);
createDiagnostics("diag-firewall", firewall.id);

const hubOutputs = getHubOutputs({
  hubVnetId: hubVnet.id,
  hubVnetName: hubVnet.name,
  hubResourceGroupName: resourceGroup.name,
  keyVaultUri: keyVault.properties.vaultUri,
  acrId: acr.id,
  acrLoginServer: acr.loginServer,
  logAnalyticsWorkspaceId: logAnalytics.id,
  firewallPrivateIp: firewall.ipConfigurations.apply((configs) => configs?.[0]?.privateIPAddress ?? ""),
  privateDnsZoneIds,
});

export const hubVnetId = hubOutputs.hubVnetId;
export const hubVnetName = hubOutputs.hubVnetName;
export const hubResourceGroupName = hubOutputs.hubResourceGroupName;
export const keyVaultUri = hubOutputs.keyVaultUri;
export const acrId = hubOutputs.acrId;
export const acrLoginServer = hubOutputs.acrLoginServer;
export const logAnalyticsWorkspaceId = hubOutputs.logAnalyticsWorkspaceId;
export const firewallPrivateIp = hubOutputs.firewallPrivateIp;
export const exportedPrivateDnsZoneIds = hubOutputs.privateDnsZoneIds;

export const firewallPolicyId = firewallPolicy.id;
export const firewallPolicyRuleCollectionGroupName = firewallPolicyRuleCollectionGroup.name;
export const monitorWorkspaceId = monitorWorkspace.id;
export const managedGrafanaId = managedGrafana.id;
export const bastionId = bastion.id;
