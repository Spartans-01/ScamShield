export const SITE = "https://scamshield.divindaniel.com";
export const SOURCE = "https://github.com/Spartans-01/ScamShield";

export interface Page {
  /** Address of the page, which is also the name of its file. */
  path: string;
  /** Short name for the menu. */
  name: string;
  title: string;
  /** What the reader gets from the page; also shown in search engines. */
  lead: string;
  /** In a few words, for the list of calls. */
  short?: string;
  body: string;
}

export interface Group {
  name: string;
  pages: Page[];
}
