import { useEffect, useState } from "react";
import type { Engine, EngineState } from "../engine/Engine";
import type { CrosshairSettings } from "./crosshairSettings";
import { ENDING_ORDER, ENDING_TITLES } from "../story/endings";
import { MenuList, type MenuItem } from "./MenuList";
import { OptionsMenu } from "./OptionsMenu";
import { Keys } from "./Keys";
import { Credits } from "./Credits";
import { QuantumInfo } from "./QuantumInfo";
import { CREATORS } from "./CreditsRoll";

type View = "main" | "confirm" | "options" | "controls" | "credits" | "quantum";

type Props = {
  engine: Engine;
  state: EngineState;
  crosshair: CrosshairSettings;
  onCrosshair: (patch: Partial<CrosshairSettings>) => void;
};

/**
 * The main menu, drawn over the room itself: whatever level the save is in
 * loads behind it, so Continue is instant, and the view drifts slowly while
 * it waits. Arrow keys or W/S move, Enter picks, Esc goes back.
 */
export function TitleScreen({ engine, state, crosshair, onCrosshair }: Props) {
  const [view, setView] = useState<View>("main");
  const loading = state.phase !== "ready" || state.transition !== null;
  const game = engine.game;

  useEffect(() => {
    if (view === "main" || view === "options") return;
    const onKey = (e: KeyboardEvent) => e.code === "Escape" && setView("main");
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [view]);

  if (view === "options") {
    return <OptionsMenu engine={engine} state={state} crosshair={crosshair} onCrosshair={onCrosshair} onBack={() => setView("main")} />;
  }

  const items: MenuItem[] = [
    ...(state.progress ? [{ id: "continue", label: "ادامه", detail: state.progress, disabled: loading, run: () => game.continueGame() }] : []),
    { id: "new", label: "بازی جدید", disabled: loading, run: () => (state.progress ? setView("confirm") : void game.beginNewGame()) },
    { id: "options", label: "تنظیمات", run: () => setView("options") },
    { id: "quantum", label: "کوانتوم", detail: "پنج موتور کوانتومی مات و کاربرد هرکدام", run: () => setView("quantum") },
    { id: "controls", label: "راهنمای کنترل‌ها", run: () => setView("controls") },
    { id: "credits", label: "عوامل سازنده", run: () => setView("credits") },
  ];

  return (
    <div className="title-screen">
      {/* Sub-screens shrink the title so their content fits a short window. */}
      <div className={view === "main" ? "title-column" : "title-column compact"}>
        <h1 className="game-title">
          اتاق <span>۰۱</span>
        </h1>
        <p className="tagline">یکی از آن‌ها خواهرت را کشته است.</p>

        {view === "main" && <MenuList items={items} label="منوی اصلی" onMove={() => engine.audio?.blip(520, 0.03)} />}

        {view === "confirm" && (
          <div className="title-panel">
            <p>از ابتدا شروع می‌کنید؟ داستانی که تا اینجا پیش رفته‌اید از دست می‌رود، اما پایان‌هایی که پیدا کرده‌اید حفظ می‌شوند.</p>
            <div className="title-actions">
              <button className="primary" onClick={() => void game.beginNewGame()} autoFocus>شروع دوباره</button>
              <button className="quiet" onClick={() => setView("main")}>بازگشت</button>
            </div>
          </div>
        )}

        {view === "controls" && (
          <div className="title-panel">
            <Keys />
            <button className="quiet" onClick={() => setView("main")} autoFocus>بازگشت<kbd>Esc</kbd>
            </button>
          </div>
        )}

        {view === "quantum" && (
          <div className="title-panel">
            <QuantumInfo story={game.story} />
            {/* No autofocus: focusing the button would scroll a long page to its end. */}
            <button className="quiet" onClick={() => setView("main")}>بازگشت<kbd>Esc</kbd>
            </button>
          </div>
        )}

        {view === "credits" && (
          <div className="title-panel">
            <p className="title-creators">ساخته‌شده توسط<strong>{CREATORS.join(" و ")}</strong>.
            </p>
            <p>بازی درباره خواهری که به یاد می‌آورید؛ ساخته‌شده برای رویداد بازی‌های کوانتومی مات.</p>
            <Credits />
            <button className="quiet" onClick={() => setView("main")} autoFocus>بازگشت<kbd>Esc</kbd>
            </button>
          </div>
        )}

        <footer className="title-footer">
          {loading ? (
            <span className="title-loading">{state.transition?.step || "آماده‌سازی اتاق"}…</span>
          ) : (
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> انتخاب · <kbd>Enter</kbd> تأیید
            </span>
          )}
          <span className="endings-found" aria-label={`${state.endingsFound.length} مورد از ۴ پایان پیدا شده`}>
            پایان‌ها{" "}
            {ENDING_ORDER.map((id) => (
              <i key={id} data-found={state.endingsFound.includes(id) || undefined} title={state.endingsFound.includes(id) ? ENDING_TITLES[id] : "هنوز پیدا نشده"} />
            ))}
          </span>
        </footer>
      </div>
    </div>
  );
}
