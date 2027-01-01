import { API } from "./api";
import { GUIDES } from "./guides";
import type { Group, Page } from "./page";
import { START } from "./start";
import { UNDERSTAND } from "./understand";

export const GROUPS: Group[] = [START, GUIDES, UNDERSTAND, API];
export const PAGES: Page[] = GROUPS.flatMap((group) => group.pages);
