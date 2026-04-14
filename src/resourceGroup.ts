import * as resources from "@pulumi/azure-native/resources";
import { location, naming, tags } from "./config";

export const resourceGroup = new resources.ResourceGroup(naming.resourceGroup, {
  resourceGroupName: naming.resourceGroup,
  location,
  tags,
});
