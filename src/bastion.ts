import * as network from "@pulumi/azure-native/network";
import { naming, tags } from "./config";
import { resourceGroup } from "./resourceGroup";
import { bastionSubnet } from "./networking";

const bastionPublicIp = new network.PublicIPAddress("pip-bastion", {
  publicIpAddressName: `pip-${naming.bastion}`,
  resourceGroupName: resourceGroup.name,
  publicIPAllocationMethod: "Static",
  sku: {
    name: "Standard",
  },
  tags,
});

export const bastion = new network.BastionHost(naming.bastion, {
  bastionHostName: naming.bastion,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  sku: {
    name: "Standard",
  },
  ipConfigurations: [
    {
      name: "bastion-ip-config",
      subnet: { id: bastionSubnet.id },
      publicIPAddress: { id: bastionPublicIp.id },
    },
  ],
  tags,
});
