import * as network from "@pulumi/azure-native/network";
import * as pulumi from "@pulumi/pulumi";
import { tags } from "./config";

type PrivateDnsZoneIdMap = Record<string, pulumi.Input<string>>;

export function createSpokepeering(
  spokeVnetId: pulumi.Input<string>,
  spokeName: string,
  hubVnetId: pulumi.Input<string>,
  hubVnetName: pulumi.Input<string>,
  hubResourceGroupName: pulumi.Input<string>,
  privateDnsZoneIds: PrivateDnsZoneIdMap,
) {
  const spokeResourceGroupName = pulumi.output(spokeVnetId).apply((id) => id.split("/")[4]);
  const spokeVnetName = pulumi.output(spokeVnetId).apply((id) => id.split("/")[8]);

  const hubToSpoke = new network.VirtualNetworkPeering(`peer-hub-to-${spokeName}`, {
    virtualNetworkPeeringName: `peer-hub-to-${spokeName}`,
    resourceGroupName: hubResourceGroupName,
    virtualNetworkName: hubVnetName,
    remoteVirtualNetwork: { id: spokeVnetId },
    allowVirtualNetworkAccess: true,
    allowForwardedTraffic: true,
    allowGatewayTransit: true,
    useRemoteGateways: false,
  });

  const spokeToHub = new network.VirtualNetworkPeering(`peer-${spokeName}-to-hub`, {
    virtualNetworkPeeringName: `peer-${spokeName}-to-hub`,
    resourceGroupName: spokeResourceGroupName,
    virtualNetworkName: spokeVnetName,
    remoteVirtualNetwork: { id: hubVnetId },
    allowVirtualNetworkAccess: true,
    allowForwardedTraffic: true,
    allowGatewayTransit: false,
    useRemoteGateways: true,
  });

  const dnsLinks = Object.entries(privateDnsZoneIds).map(([zoneName, zoneId]) => {
    const safeZoneName = zoneName.replace(/\./g, "-");
    return new network.VirtualNetworkLink(`pdns-link-${spokeName}-${safeZoneName}`, {
      virtualNetworkLinkName: `link-${spokeName}-${safeZoneName}`,
      resourceGroupName: hubResourceGroupName,
      privateZoneName: zoneName,
      location: "global",
      registrationEnabled: false,
      virtualNetwork: { id: spokeVnetId },
      tags,
    }, { dependsOn: [hubToSpoke, spokeToHub] });
  });

  return {
    hubToSpoke,
    spokeToHub,
    dnsLinks,
  };
}
