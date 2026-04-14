# Acme Corp Hub Infrastructure (Pulumi TypeScript)

Hub infrastructure for Acme Corp Hub-Spoke AKS architecture on Azure, aligned to Microsoft Learn Hub-Spoke guidance.

## Architecture (Hub-Spoke)

```text
                          +----------------------+
                          |   Shared Services    |
                          |  Key Vault / ACR /   |
                          |  DNS / Monitoring    |
                          +----------+-----------+
                                     |
                           +---------v---------+
                           |     Hub VNet      |
                           |    10.0.0.0/16    |
                           | Firewall / Bastion|
                           +----+----+----+----+
                                |    |    |
     +--------------------------+    |    +--------------------------+
     |                               |                               |
+----v----+ +----v----+ +----v----+ +----v----+ +----v----+ +----v----+ +----v----+
|  FSI    | | Retail  | |Insurance| |Distrib. | | Telco   | | Media   | | Tech    |
|10.1/16  | |10.2/16  | |10.3/16  | |10.4/16  | |10.5/16  | |10.6/16  | |10.7/16  |
+---------+ +---------+ +---------+ +---------+ +---------+ +---------+ +---------+
```

## Repository Structure

```text
.
├── Pulumi.yaml
├── Pulumi.prod.yaml
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── config.ts
│   ├── resourceGroup.ts
│   ├── networking.ts
│   ├── firewall.ts
│   ├── bastion.ts
│   ├── keyVault.ts
│   ├── acr.ts
│   ├── monitoring.ts
│   ├── dns.ts
│   ├── peering.ts
│   └── outputs.ts
└── .github/workflows/pulumi.yml
```

## Prerequisites

- Node.js 22
- Pulumi CLI
- Azure CLI
- Pulumi Cloud account/token
- Azure service principal with subscription-level contributor permissions (or finer-grained equivalent for all resources in this stack)

## Setup

```bash
npm install
pulumi login
pulumi stack init prod
pulumi config set azure-native:location eastus
pulumi config set acme-infra-hub:environment prod
pulumi config set acme-infra-hub:hubCidr 10.0.0.0/16
pulumi config set --path 'acme-infra-hub:spokeCidrs.fsi' 10.1.0.0/16
pulumi config set --path 'acme-infra-hub:spokeCidrs.retail' 10.2.0.0/16
pulumi config set --path 'acme-infra-hub:spokeCidrs.insurance' 10.3.0.0/16
pulumi config set --path 'acme-infra-hub:spokeCidrs.distribution' 10.4.0.0/16
pulumi config set --path 'acme-infra-hub:spokeCidrs.telco' 10.5.0.0/16
pulumi config set --path 'acme-infra-hub:spokeCidrs.media' 10.6.0.0/16
pulumi config set --path 'acme-infra-hub:spokeCidrs.tech' 10.7.0.0/16
```

## Configuration Reference

| Key | Description | Example |
|---|---|---|
| `azure-native:location` | Azure region | `eastus` |
| `acme-infra-hub:environment` | Environment suffix for naming | `prod` |
| `acme-infra-hub:hubCidr` | Hub VNet CIDR | `10.0.0.0/16` |
| `acme-infra-hub:spokeCidrs` | Map of spoke CIDRs | `fsi: 10.1.0.0/16` |

## Deploy

```bash
pulumi preview
pulumi up
```

## Outputs for Spokes

| Output | Purpose |
|---|---|
| `hubVnetId` | Hub VNet resource ID for peering |
| `hubVnetName` | Hub VNet name |
| `hubResourceGroupName` | Hub RG for shared resources |
| `keyVaultUri` | Key Vault URI |
| `acrLoginServer` | ACR login server |
| `logAnalyticsWorkspaceId` | Workspace ID for diagnostics/agents |
| `firewallPrivateIp` | Hub firewall private IP |
| `exportedPrivateDnsZoneIds` | Private DNS zone IDs map |

## CIDR Allocation

| Network | CIDR |
|---|---|
| Hub | `10.0.0.0/16` |
| FSI | `10.1.0.0/16` |
| Retail | `10.2.0.0/16` |
| Insurance | `10.3.0.0/16` |
| Distribution | `10.4.0.0/16` |
| Telco | `10.5.0.0/16` |
| Media | `10.6.0.0/16` |
| Tech | `10.7.0.0/16` |

## CI/CD

GitHub Actions workflow `.github/workflows/pulumi.yml`:
- Pull request to `main`: `pulumi preview`
- Push to `main`: `pulumi up`

Required repository secrets:
- `PULUMI_ACCESS_TOKEN`
- `ARM_CLIENT_ID`
- `ARM_CLIENT_SECRET`
- `ARM_TENANT_ID`
- `ARM_SUBSCRIPTION_ID`

## State Management

This repository stores Pulumi state in Azure Blob Storage using:

```yaml
backend:
  url: azblob://pulumi-state
```

Initial backend provisioning is managed in `epam-acme-corp/acme-infra-bootstrap`.

Set this environment variable in local shells and CI:

```bash
export AZURE_STORAGE_ACCOUNT=stacmestateprod
```
