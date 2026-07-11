import type { MenuItemConfig } from "@breathing-ui/react";

export const MENU_ITEMS: MenuItemConfig[] = [
  {
    id: "projects",
    label: "PROJECTS",
    tagline: "SHIPPED & SCARRED",
    splash: "var(--bsm-splash-crimson)",
    ink: "paper",
  },
  {
    id: "research",
    label: "RESEARCH",
    tagline: "CHASE THE FRONTIER",
    splash: "var(--bsm-splash-lime)",
    ink: "ink",
  },
  {
    id: "stack",
    label: "STACK",
    tagline: "WEAPONS OF CHOICE",
    splash: "var(--bsm-splash-pink)",
    ink: "ink",
  },
  {
    id: "interests",
    label: "INTERESTS",
    tagline: "OFF THE CLOCK",
    splash: "var(--bsm-splash-magenta)",
    ink: "paper",
  },
  {
    id: "about",
    label: "ABOUT ME",
    tagline: "ORIGIN STORY",
    splash: "var(--bsm-splash-white)",
    ink: "ink",
  },
  {
    id: "contact",
    label: "CONTACT",
    tagline: "SEND WORD",
    splash: "var(--bsm-splash-lime)",
    ink: "ink",
  },
];

export type SectionId = (typeof MENU_ITEMS)[number]["id"];

export const SECTION_IDS = MENU_ITEMS.map((m) => m.id);
