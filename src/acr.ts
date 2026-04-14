import * as containerregistry from "@pulumi/azure-native/containerregistry";
import * as network from "@pulumi/azure-native/network";
import { naming, tags } from "./config";
import { privateDnsZones } from "./dns";
import { sharedServicesSubnet } from "./networking";
import { resourceGroup } from "./resourceGroup";

export const acr = new containerregistry.Registry(naming.acr, {
  registryName: naming.acr,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  sku: {
    name: "Premium",
  },
  adminUserEnabled: false,
  publicNetworkAccess: "Disabled",
  policies: {
    trustPolicy: {
      status: "enabled",
      type: "Notary",
    },
  },
  tags,
});

const acrPrivateEndpoint = new network.PrivateEndpoint("pep-acr", {
  privateEndpointName: `pep-${naming.acr}`,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  subnet: {
    id: sharedServicesSubnet.id,
  },
  privateLinkServiceConnections: [
    {
      name: "acrConnection",
      privateLinkServiceId: acr.id,
      groupIds: ["registry"],
    },
  ],
  tags,
});

new network.PrivateDnsZoneGroup("pdzg-acr", {
  privateDnsZoneGroupName: "default",
  privateEndpointName: acrPrivateEndpoint.name,
  resourceGroupName: resourceGroup.name,
  privateDnsZoneConfigs: [
    {
      name: "azurecr",
      privateDnsZoneId: privateDnsZones["privatelink.azurecr.io"].id,
    },
  ],
});

// Geo-replication can be added later once additional deployment regions are selected.
