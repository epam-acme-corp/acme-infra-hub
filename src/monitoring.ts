import * as insights from "@pulumi/azure-native/insights";
import * as monitor from "@pulumi/azure-native/monitor";
import * as operationalinsights from "@pulumi/azure-native/operationalinsights";
import * as pulumi from "@pulumi/pulumi";
import { naming, tags } from "./config";
import { resourceGroup } from "./resourceGroup";

export const logAnalytics = new operationalinsights.Workspace(naming.logAnalytics, {
  workspaceName: naming.logAnalytics,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  sku: {
    name: "PerGB2018",
  },
  retentionInDays: 90,
  tags,
});

export const monitorWorkspace = new monitor.AzureMonitorWorkspace(naming.monitorWorkspace, {
  azureMonitorWorkspaceName: naming.monitorWorkspace,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  tags,
});

export function createDiagnostics(name: string, targetResourceId: pulumi.Input<string>) {
  return new insights.DiagnosticSetting(name, {
    name,
    resourceUri: targetResourceId,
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
}
