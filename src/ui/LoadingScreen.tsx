import { useMemo, useRef } from "react";

/** Fragments, one per loading screen, the way a horror game lets its files bleed into the waits. */
const LORE = [
  "\"آن موجود دروغ نمی‌گوید؛ فقط هیچ‌وقت جمله‌ای را به پایان نمی‌رساند.\"",
  "کارت ورودش در آزمایشگاه پیدا شد. پالتویش در خانه پیدا شد. خودش هیچ‌جا پیدا نشد.",
  "یک کیوبیت تا پیش از مشاهده، هم‌زمان هر دو پاسخ است. او هم همین‌طور بود.",
  "چهاردهم، بیست دقیقه مانده به دوازده. همه زمان را به یاد دارند؛ هیچ‌کس چهره‌اش را به یاد نمی‌آورد.",
  "درهای این مکان ساخته نشده‌اند؛ اندازه‌گیری شده‌اند.",
  "بعضی اتاق‌ها فقط تا وقتی وجود دارند که درونشان ایستاده‌ای.",
  "اگر چراغ‌ها خاموش شدند، نور چراغ‌قوه را روی دیوار دور نگه دار.",
  "اندوه نوعی خاطره است؛ دروغی که به‌اندازه کافی تکرار شود هم همین‌طور.",
];
import type { Transition } from "../engine/Engine";

/**
 * Black card over the canvas while one level is swapped for another. It is
 * always mounted so it can fade both ways; the last card stays on it while it
 * fades out. The progress bar only appears if a load takes long enough to
 * need one, so a quick room change is a plain dip to black.
 */
export function LoadingScreen({ transition }: { transition: Transition | null }) {
  const last = useRef<Transition | null>(null);
  if (transition) last.current = transition;
  const card = transition ?? last.current;
  const visible = transition !== null;
  // A new fragment for each new card, not for each progress update.
  const lore = useMemo(() => LORE[Math.floor(Math.random() * LORE.length)], [card?.title, card?.line]);

  return (
    <div className="loading-screen" data-visible={visible || undefined} aria-hidden={!visible}>
      {card && (
        <div className="card" role={visible ? "status" : undefined}>
          {card.title && <h1>{card.title}</h1>}
          {card.line && <p className="line">{card.line}</p>}
          <div className="bar" aria-hidden="true">
            <i style={{ transform: `scaleX(${card.progress})` }} />
          </div>
          <p className="step">{card.step}</p>
          <p className="lore">{lore}</p>
        </div>
      )}
    </div>
  );
}
