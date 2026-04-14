import * as pulumi from "@pulumi/pulumi";

const config = new pulumi.Config();
const azureConfig = new pulumi.Config("azure-native");

export const location = azureConfig.get("location") ?? "eastus";
export const environment = config.require("environment");
export const hubCidr = config.require("hubCidr");
export const spokeCidrs = config.requireObject<Record<string, string>>("spokeCidrs");

export const tags = {
  environment,
  managedBy: "pulumi",
  organization: "acme-corp",
  scope: "hub",
};

export const naming = {
  resourceGroup: `rg-acme-hub-${environment}`,
  vnet: `vnet-acme-hub-${environment}`,
  firewall: `fw-acme-hub-${environment}`,
  firewallPolicy: `fwp-acme-hub-${environment}`,
  firewallPolicyRc: `fwprc-acme-hub-${environment}`,
  bastion: `bas-acme-hub-${environment}`,
  keyVault: `kv-acme-hub-${environment}`,
  acr: `acracmehub${environment}`,
  logAnalytics: `log-acme-hub-${environment}`,
  monitorWorkspace: `mon-acme-hub-${environment}`,
  managedGrafana: `graf-acme-hub-${environment}`,
};

export const spokePrometheusWorkspaceIds = config.getObject<Record<string, string>>("spokePrometheusWorkspaceIds") ?? {};
