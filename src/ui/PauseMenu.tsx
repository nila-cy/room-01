import { useState } from "react";
import type { Engine, EngineState } from "../engine/Engine";
import type { CrosshairSettings } from "./crosshairSettings";
import { MenuList, type MenuItem } from "./MenuList";
import { OptionsMenu } from "./OptionsMenu";
import { Keys } from "./Keys";

type Props = {
  engine: Engine | null;
  state: EngineState;
  crosshair: CrosshairSettings;
  onCrosshair: (patch: Partial<CrosshairSettings>) => void;
};

type View = "main" | "options" | "controls";

/**
 * The pause screen, shown whenever play loses the pointer (Escape releases
 * it). A short list in the title screen's style, with the room still
 * visible behind it; settings live one level down, under Options. The story
 * is saved as it goes, so quitting to the title loses nothing.
 */
export function PauseMenu({ engine, state, crosshair, onCrosshair }: Props) {
  const [view, setView] = useState<View>("main");
  if (!engine) return null;
  const game = engine.game;

  if (view === "options") {
    return <OptionsMenu engine={engine} state={state} crosshair={crosshair} onCrosshair={onCrosshair} onBack={() => setView("main")} />;
  }

  const items: MenuItem[] = [
    { id: "resume", label: "ادامه بازی", run: () => engine.requestLock() },
    ...(state.journal.length ? [{ id: "journal", label: "دفترچه یادداشت", detail: `${state.journal.length} مورد ثبت‌شده`, run: () => game.openPanel("journal") }] : []),
    { id: "options", label: "تنظیمات", run: () => setView("options") },
    { id: "controls", label: "راهنمای کنترل‌ها", run: () => setView("controls") },
    { id: "quit", label: "بازگشت به صفحه آغازین", detail: "پیشرفت شما هنگام بازی ذخیره می‌شود", run: () => game.quitToTitle() },
  ];

  return (
    <div className="pause" role="dialog" aria-label="بازی متوقف شد">
      <div className="title-column">
        <span className="pause-eyebrow">{state.site ? `توقف · ${state.site.name}` : "بازی متوقف شد"}</span>
        <h1 className="pause-place">{state.site ? state.site.roomName : state.place}</h1>
        {state.objective && view === "main" && <p className="objective-line">{state.objective}</p>}

        {view === "main" ? (
          <MenuList items={items} label="منوی توقف" onMove={() => engine.audio?.blip(520, 0.03)} />
        ) : (
          <div className="title-panel">
            <Keys />
            <button className="quiet" onClick={() => setView("main")} autoFocus onKeyDown={(e) => e.code === "Escape" && setView("main")}>بازگشت<kbd>Esc</kbd>
            </button>
          </div>
        )}

        {import.meta.env.DEV && view === "main" && (
          <p className="dev-jumps">
            ابزار توسعه:
            <button className="quiet" onClick={() => void game.jumpTo("house")}>
              House
            </button>
            <button className="quiet" onClick={() => void game.jumpTo("lab")}>
              Lab
            </button>
            <button className="quiet" onClick={() => void game.jumpToTrial("house")}>
              Trial
            </button>
            <button className="quiet" onClick={() => void game.jumpToTrial("house", "lab")}>
              Second trial
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
