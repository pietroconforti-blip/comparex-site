export type IntegrationReadiness = {
  id: "spusu" | "yesss";
  name: string;
  category: "mobile";
  country: "Austria";
  partnership: "not_confirmed";
  api: "not_connected";
  sandbox: "not_confirmed";
  embeddedSigning: "not_available";
  statusUpdates: "not_available";
  commission: "not_agreed";
  officialUrl: string;
  note: string;
};

/**
 * Readiness only. This is not a list of contracted partners.
 * Do not mark any field as live without a written agreement and a real API.
 */
export const mobileProviders: IntegrationReadiness[] = [
  {
    id: "spusu",
    name: "spusu",
    category: "mobile",
    country: "Austria",
    partnership: "not_confirmed",
    api: "not_connected",
    sandbox: "not_confirmed",
    embeddedSigning: "not_available",
    statusUpdates: "not_available",
    commission: "not_agreed",
    officialUrl: "https://www.spusu.at/",
    note: "First intended mobile provider. No public intermediary programme, API, sandbox or commission has been confirmed. CompareX cannot submit or sign a spusu contract.",
  },
  {
    id: "yesss",
    name: "yesss!",
    category: "mobile",
    country: "Austria",
    partnership: "not_confirmed",
    api: "not_connected",
    sandbox: "not_confirmed",
    embeddedSigning: "not_available",
    statusUpdates: "not_available",
    commission: "not_agreed",
    officialUrl: "https://www.yesss.at/",
    note: "A retail distribution network is public. That is not an online intermediary API, and no commission has been agreed.",
  },
];

export function providerIdFor(name: string): "spusu" | "yesss" | null {
  const value = name.toLowerCase();
  if (value.includes("spusu")) return "spusu";
  if (value.includes("yesss")) return "yesss";
  return null;
}

export function mobileProvider(name: string) {
  const id = providerIdFor(name);
  return id ? mobileProviders.find((provider) => provider.id === id) ?? null : null;
}
