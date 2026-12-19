import { useEffect } from "react";
import type { Engine } from "../engine/Engine";
import { SisterPhoto, preloadSister } from "./SisterPhoto";

const LINES = [
  "روآن لنگدن خواهری داشت.",
  "تماس تلفنی ساعت بیست دقیقه مانده به دوازده را به یاد دارد. بیشتر مراسم خاکسپاری را به یاد می‌آورد. خنده‌های او را هم به یاد دارد.",
  "اما چهره‌اش را به یاد نمی‌آورد.",
  "امشب در اتاقی بیدار می‌شود که هرگز ندیده است؛ و در آن تنها نیست.",
];

/**
 * The opening card of a new game, while Room 01 loads behind it. The lines
 * fade in one by one; waking up takes the pointer, so the button (or Enter)
 * is the click pointer lock needs.
 */
export function Prologue({ engine, ready }: { engine: Engine; ready: boolean }) {
  useEffect(preloadSister, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A focused button clicks itself on Enter and Space; this covers the rest of the page.
      if (ready && (e.code === "Enter" || e.code === "Space") && document.activeElement?.tagName !== "BUTTON") {
        e.preventDefault();
        engine.game.wake();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [engine, ready]);

  return (
    <div className="prologue" role="dialog" aria-label="پیش‌درآمد">
      <div className="prologue-body">
      <SisterPhoto kind="memory" stage={2} caption={false} />
      <div className="card">
        {LINES.map((line, i) => (
          <p key={line} style={{ animationDelay: `${0.4 + i * 1.6}s` }}>
            {line}
          </p>
        ))}
        <button className="primary" style={{ animationDelay: `${0.4 + LINES.length * 1.6}s` }} disabled={!ready} onClick={() => engine.game.wake()} autoFocus>
          {ready ? "بیدار شو" : "…"}
        </button>
      </div>
      </div>
    </div>
  );
}
