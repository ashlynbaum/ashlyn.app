import siteJson from "../../content/site.json";

export type FitRoleId = "lead" | "agents" | "growth" | "martech" | "regulated" | "zero";

export type ProofPoint = {
  n: string;
  what: string;
  where: string;
};

export type FitRole = {
  color: string;
  label: string;
  rolesAction: string;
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
  href?: string;
  siteLabel?: string;
};

export type CasePhone = {
  img: string;
  alt: string;
  rot?: string;
  y?: string;
  bg?: string;
  isl?: string;
};

export type CaseStudy = {
  color: string;
  where: string;
  kicker?: string;
  visitHref?: string;
  visitLabel?: string;
  title: string;
  dek: string;
  meta: { k: string; v: string }[];
  heroSlot?: string;
  heroImg?: string;
  heroAlt?: string;
  heroFit?: string;
  heroBg?: string;
  heroPhones?: CasePhone[];
  leadN?: string;
  leadMsg?: string;
  leadSub?: string;
  leadImg?: string;
  leadAlt?: string;
  img2?: string;
  img2Alt?: string;
  img2Cap?: string;
  problem: string;
  did: { n: string; h: string; p: string }[];
  screensLine?: string;
  screens?: {
    k: string;
    h: string;
    p: string;
    shots: { img: string; alt: string; cap: string }[];
  }[];
  governmentWork?: {
    title: string;
    items: { k: string; h: string; p: string }[];
  };
  download?: {
    href: string;
    file: string;
    cover: string;
    title: string;
    meta: string;
    line: string;
    button: string;
  };
  pipeLine?: string;
  pipe?: { n: string; h: string; p: string; check?: string }[];
  pipeStack?: string;
  evalLine?: string;
  evals?: { stage: string; what: string; how: string; fail: string }[];
  calls?: { k: string; h: string; p: string }[];
  results: { n: string; what: string }[];
  videosLine?: string;
  videosHref?: string;
  videosLabel?: string;
  videos?: { src: string; poster: string; title: string; words: string }[];
  diff?: string;
  liveHref?: string;
  liveLabel?: string;
  artifacts: { slot: string; cap: string }[];
  nextHref?: string;
  nextLabel?: string;
  labOnly?: boolean;
  pipeTitle?: string;
  evalTitle?: string;
  callsTitle?: string;
};

export type Site = typeof siteJson;

export const site = siteJson as Site;

export const fitRoleIds = Object.keys(site.fitRoles) as FitRoleId[];

export const caseIds = Object.keys(site.caseStudies);

export const caseTabIds = caseIds.filter((id) => {
  const study = site.caseStudies[id as keyof typeof site.caseStudies] as { labOnly?: boolean };
  return !study.labOnly;
});

export const forParam: Record<string, FitRoleId> = {
  leadership: "lead",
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
