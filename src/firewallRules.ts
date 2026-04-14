import { spokeCidrs } from "./config";

const spokeAddressSpaces = Object.values(spokeCidrs);

export const firewallRuleCollections: any[] = [
  {
    name: "rc-network-platform-egress",
    priority: 100,
    ruleCollectionType: "FirewallPolicyFilterRuleCollection",
    action: { type: "Allow" },
    rules: [
      {
        name: "allow-aks-to-hub-private-services-443",
        ruleType: "NetworkRule",
        ipProtocols: ["TCP"],
        sourceAddresses: spokeAddressSpaces,
        destinationAddresses: ["10.0.0.0/8"],
        destinationPorts: ["443"],
      },
      {
        name: "allow-aks-to-monitoring-fqdns-443",
        ruleType: "NetworkRule",
        ipProtocols: ["TCP"],
        sourceAddresses: spokeAddressSpaces,
        destinationFqdns: [
          "*.azurecr.io",
          "*.vault.azure.net",
          "*.opinsights.azure.com",
          "*.monitor.azure.com",
        ],
        destinationPorts: ["443"],
      } as any,
    ],
  },
  {
    name: "rc-network-deny-spoke-to-spoke",
    priority: 150,
    ruleCollectionType: "FirewallPolicyFilterRuleCollection",
    action: { type: "Deny" },
    rules: [
      {
        name: "deny-spoke-to-spoke-any",
        ruleType: "NetworkRule",
        ipProtocols: ["Any"],
        sourceAddresses: spokeAddressSpaces,
        destinationAddresses: spokeAddressSpaces,
        destinationPorts: ["*"],
      },
    ],
  },
  {
    name: "rc-app-egress",
    priority: 200,
    ruleCollectionType: "FirewallPolicyFilterRuleCollection",
    action: { type: "Allow" },
    rules: [
      {
        name: "allow-platform-fqdns",
        ruleType: "ApplicationRule",
        sourceAddresses: spokeAddressSpaces,
        protocols: [{ protocolType: "Https", port: 443 }],
        targetFqdns: [
          "*.azurecr.io",
          "*.blob.core.windows.net",
          "*.microsoft.com",
          "*.ubuntu.com",
          "*.docker.io",
          "ghcr.io",
          "*.github.com",
        ],
      },
    ],
  },
];
