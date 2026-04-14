import * as authorization from "@pulumi/azure-native/authorization";
import * as insights from "@pulumi/azure-native/insights";
import * as keyvault from "@pulumi/azure-native/keyvault";
import * as network from "@pulumi/azure-native/network";
import { naming, tags } from "./config";
import { privateDnsZones } from "./dns";
import { logAnalytics } from "./monitoring";
import { sharedServicesSubnet } from "./networking";
import { resourceGroup } from "./resourceGroup";

const clientConfig = authorization.getClientConfigOutput();

export const keyVault = new keyvault.Vault(naming.keyVault, {
  vaultName: naming.keyVault,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  properties: {
    tenantId: clientConfig.tenantId,
    enableRbacAuthorization: true,
    enablePurgeProtection: true,
    softDeleteRetentionInDays: 90,
    enabledForDeployment: false,
    enabledForDiskEncryption: false,
    enabledForTemplateDeployment: false,
    publicNetworkAccess: "Disabled",
    networkAcls: {
      defaultAction: "Deny",
      bypass: "AzureServices",
    },
    sku: {
      family: "A",
      name: "premium",
    },
  },
  tags,
});

const keyVaultPrivateEndpoint = new network.PrivateEndpoint("pep-keyvault", {
  privateEndpointName: `pep-${naming.keyVault}`,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  subnet: {
    id: sharedServicesSubnet.id,
  },
  privateLinkServiceConnections: [
    {
      name: "keyVaultConnection",
      privateLinkServiceId: keyVault.id,
      groupIds: ["vault"],
    },
  ],
  tags,
});

new network.PrivateDnsZoneGroup("pdzg-keyvault", {
  privateDnsZoneGroupName: "default",
  privateEndpointName: keyVaultPrivateEndpoint.name,
  resourceGroupName: resourceGroup.name,
  privateDnsZoneConfigs: [
    {
      name: "vaultcore",
      privateDnsZoneId: privateDnsZones["privatelink.vaultcore.azure.net"].id,
    },
  ],
});

new insights.DiagnosticSetting("diag-keyvault", {
  name: "diag-keyvault",
  resourceUri: keyVault.id,
  workspaceId: logAnalytics.id,
  logs: [
    {
      categoryGroup: "allLogs",
      enabled: true,
    },
  ],
  metrics: [
    {
      category: "AllMetrics",
      enabled: true,
    },
  ],
});
