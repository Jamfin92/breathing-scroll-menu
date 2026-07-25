import { useCallback, useEffect, useState, type JSX } from "react";
import {
  BreathingMenu,
  CommandCounter,
  CompassCircle,
  GrungeBackdrop,
  HudPanel,
  PigmentField,
  RoughFilterDefs,
  type BreathingMenuVariant,
} from "@breathing-ui/react";
import { MENU_ITEMS, SECTION_IDS, type SectionId } from "./menu.config";
import { StyleToggle } from "./StyleToggle";
import { Projects } from "./sections/Projects";
import { Research } from "./sections/Research";
import { Stack } from "./sections/Stack";
import { Interests } from "./sections/Interests";
import { AboutMe } from "./sections/AboutMe";
import { Contact } from "./sections/Contact";
import "./app.css";

type View = "menu" | SectionId;

const SECTIONS: Record<SectionId, (props: {
  title: string;
  tagline: string;
  accent: string;
  onBack: () => void;
}) => JSX.Element> = {
  projects: Projects,
  research: Research,
  stack: Stack,
  interests: Interests,
  about: AboutMe,
  contact: Contact,
};

function viewFromHash(): View {
  const id = window.location.hash.replace(/^#\/?/, "");
  return (SECTION_IDS as string[]).includes(id) ? (id as SectionId) : "menu";
}

const VARIANT_KEY = "pf-menu-variant";

function readVariant(): BreathingMenuVariant {
  try {
    return localStorage.getItem(VARIANT_KEY) === "leveled" ? "leveled" : "breathing";
  } catch {
    return "breathing";
  }
}

export default function App(): JSX.Element {
  const [view, setView] = useState<View>(viewFromHash);
  const [selectedId, setSelectedId] = useState<string>(
    viewFromHash() === "menu" ? MENU_ITEMS[0]!.id : viewFromHash(),
  );
  const [leaving, setLeaving] = useState(false);
  const [menuVariant, setMenuVariant] = useState<BreathingMenuVariant>(readVariant);

  const changeVariant = useCallback((v: BreathingMenuVariant) => {
    setMenuVariant(v);
    try {
      localStorage.setItem(VARIANT_KEY, v);
    } catch {
      /* storage unavailable — the toggle still works for this session */
    }
  }, []);

  // keep view in sync with the address bar (back button, deep links)
  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const goTo = useCallback((id: string) => {
    // play the menu leave animation, then swap views via the hash
    setLeaving(true);
    window.setTimeout(() => {
      setLeaving(false);
      window.location.hash = `#/${id}`;
    }, 250);
  }, []);

  const backToMenu = useCallback(() => {
    window.location.hash = "";
  }, []);

  // Esc returns to the menu from any section
  useEffect(() => {
    if (view === "menu") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") backToMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, backToMenu]);

  const selectedIndex = Math.max(0, MENU_ITEMS.findIndex((m) => m.id === selectedId));
  const activeItem = view !== "menu" ? MENU_ITEMS.find((m) => m.id === view) : undefined;
  const ActiveSection = view !== "menu" ? SECTIONS[view] : undefined;
  // the backdrop field tints to whatever is in focus — the highlighted menu
  // item, or the section you are actually reading
  const fieldAccent = activeItem?.splash ?? MENU_ITEMS[selectedIndex]!.splash;
  // …and its accent band sits at that thing's height, so the colour is always
  // behind content. The menu cascade runs roughly 18%–80% down the viewport;
  // a section puts its title up top instead.
  const fieldFocus =
    view === "menu"
      ? 0.18 + (selectedIndex / Math.max(1, MENU_ITEMS.length - 1)) * 0.62
      : 0.26;

  return (
    <>
      <RoughFilterDefs />
      <GrungeBackdrop>
        <PigmentField
          accent={fieldAccent}
          focus={fieldFocus}
          pulse={view === "menu" ? selectedId : view}
          maskToWash
        />
        <div className="pf-hero-shade" />
      </GrungeBackdrop>

      {view === "menu" || ActiveSection == null || activeItem == null ? (
        <main className={`pf-menu-screen${leaving ? " is-leaving" : ""}`}>
          <BreathingMenu
            items={MENU_ITEMS}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onConfirm={goTo}
            disabled={leaving}
            variant={menuVariant}
          />
          <CommandCounter index={selectedIndex} />
          <HudPanel
            stats={[
              { label: "Models shipped", value: "14" },
              { label: "GPU hours", value: "49,550" },
            ]}
            hints={[
              { keyLabel: "↵", action: "Confirm" },
              { keyLabel: "Esc", action: "Back" },
            ]}
          />
          <div className="pf-compass">
            <CompassCircle text="AI ENGINEER • PORTFOLIO • 2026" badge="J" size={230} />
          </div>
          <StyleToggle variant={menuVariant} onChange={changeVariant} />
        </main>
      ) : (
        <ActiveSection
          title={activeItem.label}
          tagline={activeItem.tagline}
          accent={activeItem.splash}
          onBack={backToMenu}
        />
      )}
    </>
  );
}
