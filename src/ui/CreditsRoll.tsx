import { useEffect } from "react";
import type { StoryState } from "../story/state";
import { BAKED } from "../story/moth";

export const CREATORS = ["خانت زوه ناینگ (آیزاک)", "کیاو لوین (ویلیام)"];

const SECTIONS: ReadonlyArray<{ heading: string; lines: string[] }> = [
  { heading: "ساخته‌شده توسط", lines: CREATORS },
  { heading: "ساخته‌شده برای", lines: ["رویداد بازی‌های کوانتومی مات"] },
  { heading: "ساخته‌شده با", lines: ["تری‌جی‌اس · ریکت · تایپ‌اسکریپت · وایت"] },
  { heading: "سلاح", lines: ["«پویانمایی اول‌شخص تپانچه برتا» اثر برنر", "CC BY 4.0"] },
  { heading: "موجود", lines: ["«موجود ترسناک» اثر شدمن", "CC BY 4.0"] },
  { heading: "صداهای سلاح", lines: ["سینث۲ · جی‌اف‌ال۷ (بدون حق نشر)", "فست‌سان (مجوز انتساب ۳٫۰) · دب‌ساوند (مجوز انتساب غیرتجاری ۴٫۰)", "از وبگاه فری‌ساوند"] },
  { heading: "سایر موارد", lines: ["اتاق‌ها، شخصیت‌ها، موسیقی و طراحی صدا برای همین بازی ساخته شده‌اند."] },
];

/**
 * The end credits, rolling up the screen once. Esc, Enter or the button skips
 * to the end; so does the roll finishing on its own.
 */
export function CreditsRoll({ onDone, coin, labyrinths }: { onDone: () => void; coin: StoryState["coinProof"]; labyrinths: string[] }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
        e.preventDefault();
        onDone();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onDone]);

  return (
    <div className="credits-roll" role="dialog" aria-label="عوامل سازنده">
      <div className="roll" onAnimationEnd={onDone}>
        <h1 className="game-title">
          اتاق <span>۰۱</span>
        </h1>
        <section>
          <h2>کوانتوم، ساخته مات</h2>
          <p>پنج موتور مات در این بازی به کار رفته‌اند.</p>
          <p className="roll-proof">پرتاب سکه مقصد را تعیین کرد · هزارتوی کوانتومی درهای آن را اندازه‌گیری کرد</p>
          <p className="roll-proof">محو کوانتومی چهره‌اش را ساخت · محو انتقالی آن را از هم پاشید · پژواک پس‌علّی صدای موجود است</p>
          {labyrinths.map((job) => (
            <p className="roll-proof" key={job}>
              هزارتوی تو · شناسه اجرا {job}
            </p>
          ))}
          <p className="roll-proof">محو · {BAKED.blur.map((j) => j.slice(0, 8)).join(" · ")}</p>
          <p className="roll-proof">محو انتقالی · {BAKED.teleblur.map((j) => j.slice(0, 8)).join(" · ")}</p>
          <p className="roll-proof">پژواک پس‌علّی · {BAKED.echo.slice(0, 8)}</p>
        </section>
        {coin && (
          <section>
            <h2>سکه تو</h2>
            {coin.source === "moth" ? (
              <>
                <p>با موتور پرتاب سکه مات اندازه‌گیری شد</p>
                <p>
                  {coin.heads} شیر، {coin.tails} خط، از یک کیوبیت در حالت برهم‌نهی
                </p>
                <p className="roll-proof">شناسه اجرا {coin.jobId}</p>
              </>
            ) : (
              <p>به‌صورت محلی پرتاب شد؛ مات به‌موقع پاسخ نداد</p>
            )}
          </section>
        )}
        {SECTIONS.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            {s.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </section>
        ))}
        <p className="roll-end">از اینکه بازی کردید سپاسگزاریم.</p>
      </div>
      <button className="quiet roll-skip" onClick={onDone}>رد کردن<kbd>Esc</kbd>
      </button>
    </div>
  );
}
