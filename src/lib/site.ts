import siteJson from "../../content/site.json";

export type FitRoleId = "agents" | "growth" | "martech" | "regulated" | "zero";

export type ProofPoint = {
  n: string;
  what: string;
  where: string;
};

export type FitRole = {
  color: string;
  label: string;
  line: string;
  hi: string[];
  url: string;
  caseId: string;
  proof: string[];
  caption: string;
  kicker: string;
  head: string;
  need: string;
  case: string;
  pts: ProofPoint[];
};

export type WorkItem = {
  c: string;
  name: string;
  role: string;
  desc: string;
};

export type CaseStudy = {
  color: string;
  where: string;
  title: string;
  dek: string;
  meta: { k: string; v: string }[];
  heroSlot: string;
  heroImg?: string;
  heroAlt?: string;
  heroFit?: string;
  heroBg?: string;
  img2?: string;
  img2Alt?: string;
  img2Cap?: string;
  problem: string;
  did: { n: string; h: string; p: string }[];
  calls?: { k: string; h: string; p: string }[];
  results: { n: string; what: string }[];
  diff?: string;
  artifacts: { slot: string; cap: string }[];
};

export type Site = typeof siteJson;

export const site = siteJson as Site;

export const fitRoleIds = Object.keys(site.fitRoles) as FitRoleId[];

export const caseIds = Object.keys(site.caseStudies);

export const forParam: Record<string, FitRoleId> = {
  ai: "agents",
  growth: "growth",
  martech: "martech",
  regulated: "regulated",
  health: "regulated",
  "0to1": "zero",
};

export function splitRole(role: string) {
  const [title, years] = role.split(" · ");
  return { title: title ?? role, years: years ?? "" };
}
