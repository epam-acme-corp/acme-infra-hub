import * as dashboard from "@pulumi/azure-native/dashboard";
import * as insights from "@pulumi/azure-native/insights";
import * as monitor from "@pulumi/azure-native/monitor";
import * as operationalinsights from "@pulumi/azure-native/operationalinsights";
import * as pulumi from "@pulumi/pulumi";
import { naming, spokePrometheusWorkspaceIds, tags } from "./config";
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

export const managedGrafana = new dashboard.Grafana(naming.managedGrafana, {
  name: naming.managedGrafana,
  resourceGroupName: resourceGroup.name,
  location: resourceGroup.location,
  sku: {
    name: "Standard",
  },
  identity: {
    type: "SystemAssigned",
  },
  deterministicOutboundIP: "Enabled",
  publicNetworkAccess: "Disabled",
  apiKey: {
    enabled: false,
  },
  grafanaIntegrations: {
    azureMonitorWorkspaceIntegrations: [
      {
        azureMonitorWorkspaceResourceId: monitorWorkspace.id,
      },
    ],
  },
  zoneRedundancy: "Enabled",
  tags,
} as any);

export const managedPrometheusDataSources = Object.entries(spokePrometheusWorkspaceIds).map(([spoke, workspaceId]) => ({
  name: `${spoke}-prometheus`,
  type: "prometheus",
  azureMonitorWorkspaceId: workspaceId,
}));

export const grafanaDashboardDefinitions = [
  {
    name: "cluster-health",
    title: "AKS Cluster Health",
    tags: ["platform", "aks", "health"],
  },
  {
    name: "node-utilization",
    title: "AKS Node Utilization",
    tags: ["platform", "aks", "capacity"],
  },
  {
    name: "pod-status",
    title: "AKS Pod Status",
    tags: ["platform", "aks", "workloads"],
  },
  {
    name: "network-policy-drops",
    title: "AKS Network Policy Drops",
    tags: ["platform", "aks", "network-policy"],
  },
];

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
