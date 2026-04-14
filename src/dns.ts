import * as network from "@pulumi/azure-native/network";
import { tags } from "./config";
import { hubVnet } from "./networking";
import { resourceGroup } from "./resourceGroup";

const zoneNames = [
  "privatelink.azurecr.io",
  "privatelink.vaultcore.azure.net",
  "privatelink.postgres.database.azure.com",
  "privatelink.mongo.cosmos.azure.com",
  "privatelink.redis.cache.windows.net",
  "azmk8s.io",
];

export const privateDnsZones = zoneNames.reduce<Record<string, network.PrivateZone>>((acc, zoneName) => {
  const safeName = zoneName.replace(/\./g, "-");
  const zone = new network.PrivateZone(`pdns-${safeName}`, {
    privateZoneName: zoneName,
    location: "global",
    resourceGroupName: resourceGroup.name,
    tags,
  });

  new network.VirtualNetworkLink(`pdns-link-hub-${safeName}`, {
    privateZoneName: zone.name,
    resourceGroupName: resourceGroup.name,
    registrationEnabled: false,
    location: "global",
    virtualNetworkLinkName: `link-hub-${safeName}`,
    virtualNetwork: { id: hubVnet.id },
    tags,
  });

  acc[zoneName] = zone;
  return acc;
}, {});

export const privateDnsZoneIds = Object.fromEntries(
  Object.entries(privateDnsZones).map(([zoneName, zone]) => [zoneName, zone.id]),
);
