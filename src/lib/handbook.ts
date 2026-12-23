import v1 from "../../content/handbook-v1.json";

export type HandbookEdition = "v1" | "v2";

export type RichPart = {
  text: string;
  href: string | null;
  bold: boolean;
  italic: boolean;
};

export type HandbookBlock =
  | { type: "h2" | "h3" | "h4" | "p" | "quote" | "callout"; text: string | RichPart[] }
  | { type: "ul" | "ol"; items: Array<string | { text: RichPart[]; children?: RichPart[][] }> }
  | { type: "image"; src: string; alt: string; caption?: RichPart[] }
  | { type: "hr" };

export type HandbookChapter = {
  slug: string;
  title: string;
  blocks: HandbookBlock[];
};

export type Handbook = {
  title: string;
  edition?: string;
  status?: string;
  dek?: string;
  chapters: HandbookChapter[];
};

export const handbookV1 = v1 as Handbook;

export function handbookFor(_edition?: HandbookEdition) {
  return handbookV1;
}

export function chapterIndex(_edition: HandbookEdition, slug: string) {
  return handbookV1.chapters.findIndex((chapter) => chapter.slug === slug);
}
