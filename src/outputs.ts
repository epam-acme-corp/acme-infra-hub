import * as pulumi from "@pulumi/pulumi";

export type HubOutputs = {
  hubVnetId: pulumi.Output<string>;
  hubVnetName: pulumi.Output<string>;
  hubResourceGroupName: pulumi.Output<string>;
  keyVaultUri: pulumi.Output<string | undefined>;
  acrId: pulumi.Output<string>;
  acrLoginServer: pulumi.Output<string>;
  logAnalyticsWorkspaceId: pulumi.Output<string>;
  firewallPrivateIp: pulumi.Output<string>;
  privateDnsZoneIds: Record<string, pulumi.Output<string>>;
};

export function getHubOutputs(outputs: HubOutputs) {
  return outputs;
}
