import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import type { Engine, EngineState } from "../engine/Engine";
import { FRAME_CAPS, type FrameCap } from "../engine/Pacer";
import { CROSSHAIR_PRESETS, type CrosshairSettings } from "./crosshairSettings";
import { Crosshair } from "./Crosshair";

type Category = "camera" | "display" | "audio" | "crosshair" | "extras";

const CATEGORIES: ReadonlyArray<{ id: Category; label: string; help: string }> = [
  { id: "camera", label: "دوربین", help: "نحوه حرکت دید." },
  { id: "display", label: "نمایش", help: "روشنایی، لامپ و میزان فشاری که بازی به کارت گرافیک وارد می‌کند." },
  { id: "audio", label: "صدا", help: "بلندی صدا و موسیقی دلهره‌آور پس‌زمینه." },
  { id: "crosshair", label: "نشانه‌گیر", help: "علامت هدف‌گیری در مرکز صفحه؛ تغییرات در پیش‌نمایش دیده می‌شوند." },
  { id: "extras", label: "امکانات بیشتر", help: "تصاویر دلخواه را روی تابلوها بگذارید، شخصیت خود را جایگزین کنید و از ابزارهای عیب‌یابی استفاده کنید." },
];

const ON_OFF = [
  { value: true, label: "روشن" },
  { value: false, label: "خاموش" },
];

const STYLES: ReadonlyArray<{ value: CrosshairSettings["style"]; label: string }> = [
  { value: "cross-dot", label: "صلیب و نقطه" },
  { value: "cross", label: "صلیب" },
  { value: "dot", label: "نقطه" },
  { value: "circle", label: "دایره" },
];

const COLOURS = ["#5ef2c0", "#f1e9dc", "#ff4d4d", "#9fb4d8", "#ffd84a"];

type Props = {
  engine: Engine;
  state: EngineState;
  crosshair: CrosshairSettings;
  onCrosshair: (patch: Partial<CrosshairSettings>) => void;
  onBack: () => void;
};

/**
 * Options the way a console horror game lays them out: categories down the
 * left, one setting per row with its value on the right, and a line at the
 * bottom explaining whichever row the pointer or focus is on. Q and E switch
 * category, Esc goes back.
 */
export function OptionsMenu({ engine, state, crosshair, onCrosshair, onBack }: Props) {
  const [category, setCategory] = useState<Category>("camera");
  const [help, setHelp] = useState("");
  const info = CATEGORIES.find((c) => c.id === category)!;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") onBack();
      const step = e.code === "KeyE" ? 1 : e.code === "KeyQ" ? -1 : 0;
      if (!step || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const i = CATEGORIES.findIndex((c) => c.id === category);
      setCategory(CATEGORIES[(i + step + CATEGORIES.length) % CATEGORIES.length].id);
      setHelp("");
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [category, onBack]);

  const row = (label: string, text: string, control: ReactNode) => (
    <div className="option-row" key={label} onMouseEnter={() => setHelp(text)} onFocusCapture={() => setHelp(text)}>
      <span className="option-label">{label}</span>
      <div className="option-control">{control}</div>
    </div>
  );

  const preset = CROSSHAIR_PRESETS.findIndex((p) => (Object.keys(p.settings) as (keyof CrosshairSettings)[]).every((k) => p.settings[k] === crosshair[k]));
  const onPicture = (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void engine.setSignPicture(id, file);
    e.target.value = "";
  };

  let rows: ReactNode;
  if (category === "camera") {
    rows = [
      row("حساسیت ماوس", "میزان چرخش دید با هر حرکت ماوس.", <Bar value={state.sensitivity} min={0.4} max={6} step={0.1} onChange={(v) => engine.setSensitivity(v)} />),
      row("میدان دید", "میدان دید بازتر بخش بیشتری از اتاق را نشان می‌دهد؛ میدان دید بسته‌تر حس نزدیکی و تنگنا ایجاد می‌کند.", <Bar value={state.fov} min={60} max={105} step={1} format={(v) => `${v}°`} onChange={(v) => engine.setFov(v)} />),
      row("تکان سر", "تکان دوربین هنگام راه رفتن روآن؛ اگر باعث سرگیجه می‌شود خاموشش کنید.", <Choice value={state.headBob} options={ON_OFF} onChange={(v) => engine.setHeadBob(v)} />),
    ];
  } else if (category === "display") {
    rows = [
      row("روشنایی", "اگر مدارک را نمی‌بینید، روشنایی را افزایش دهید. بازی باید تاریک باشد، نه ناخوانا.", <Bar value={state.exposure} min={0.5} max={2.5} step={0.05} onChange={(v) => engine.setExposure(v)} />),
      row("سوسو زدن نور", "سوسو زدن لامپ و افت‌وخیز نور؛ خاموش کردن آن برای چشم راحت‌تر است.", <Choice value={state.flicker} options={ON_OFF} onChange={(v) => engine.setFlicker(v)} />),
      row("کیفیت جلوه‌ها", "کیفیت بالا سایه‌زنی محیطی و دانه‌بندی فیلم را اضافه می‌کند. کیفیت پایین برای دستگاه‌های ضعیف مناسب‌تر است.", <Choice value={state.quality} options={[{ value: true, label: "بالا" }, { value: false, label: "پایین" }]} onChange={(v) => engine.setQuality(v)} />),
      row("محدودیت نرخ فریم", "محدودیت کمتر باعث کاهش گرما و صدا می‌شود. منوها و گفتگوها خودبه‌خود فریم کمتری دارند.", <Choice value={state.frameCap} options={FRAME_CAPS.map((cap) => ({ value: cap, label: cap ? `${cap} فریم بر ثانیه` : "بدون محدودیت" }))} onChange={(v) => engine.setFrameCap(v as FrameCap)} />),
      row("وضوح تصویر پویا", "هنگام افت نرخ فریم وضوح تصویر را کاهش می‌دهد و پس از بهبود عملکرد دوباره بالا می‌برد.", <Choice value={state.autoResolution} options={ON_OFF} onChange={(v) => engine.setAutoResolution(v)} />),
    ];
  } else if (category === "audio") {
    rows = [
      row("صدا", "روشن یا خاموش کردن همه صداها. صداها هنگام بازی تولید می‌شوند و با نخستین کلیک آغاز خواهند شد.", <Choice value={state.sound} options={ON_OFF} onChange={() => engine.toggleSound()} />),
      row("بلندی صدا", "میزان بلندی کلی صدا.", <Bar value={state.volume} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => engine.setVolume(v)} />),
      row("فضاسازی صوتی ترسناک", "صدای بم پس‌زمینه، حرکت پشت دیوارها، ضربان قلب هنگام نزدیک شدن خطر و صداهای ناگهانی. با خاموش کردن این گزینه، صدای قدم‌ها، گفتگوها و سلاح باقی می‌ماند.", <Choice value={state.ambience} options={ON_OFF} onChange={(v) => engine.setAmbience(v)} />),
    ];
  } else if (category === "crosshair") {
    rows = [
      <div className="crosshair-preview" key="preview" aria-hidden="true">
        <Crosshair engine={null} settings={crosshair} focused={false} hidden={false} preview />
      </div>,
      row("الگوی آماده", "یک نشانه‌گیر آماده انتخاب کنید و سپس آن را در پایین تنظیم کنید.", <Choice value={preset} options={[...CROSSHAIR_PRESETS.map((p, i) => ({ value: i, label: p.name })), ...(preset < 0 ? [{ value: -1, label: "سفارشی" }] : [])]} onChange={(i) => i >= 0 && onCrosshair(CROSSHAIR_PRESETS[i].settings)} />),
      row("شکل", "شکل نشانه‌گیر.", <Choice value={crosshair.style} options={STYLES} onChange={(style) => onCrosshair({ style })} />),
      row("رنگ", "یکی از رنگ‌ها یا با آخرین گزینه هر رنگی را انتخاب کنید.", <Swatches value={crosshair.color} onChange={(color) => onCrosshair({ color })} />),
      row("اندازه", "طول هر خط.", <Bar value={crosshair.length} min={0} max={24} step={1} onChange={(length) => onCrosshair({ length })} />),
      row("ضخامت", "ضخامت هر خط.", <Bar value={crosshair.thickness} min={1} max={6} step={1} onChange={(thickness) => onCrosshair({ thickness })} />),
      row("فاصله", "فاصله در مرکز نشانه‌گیر.", <Bar value={crosshair.gap} min={0} max={20} step={1} onChange={(gap) => onCrosshair({ gap })} />),
      row("حاشیه", "حاشیه تیره باعث می‌شود نشانه‌گیر روی دیوارهای روشن هم دیده شود.", <Bar value={crosshair.outline} min={0} max={3} step={1} onChange={(outline) => onCrosshair({ outline })} />),
      row("شفافیت", "میزان تیرگی نشانه‌گیر.", <Bar value={crosshair.alpha} min={0.2} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} onChange={(alpha) => onCrosshair({ alpha })} />),
      row("گسترش هنگام حرکت", "هنگام حرکت و شلیک، خطوط از هم باز می‌شوند تا میزان دقت را نشان دهند.", <Choice value={crosshair.dynamic} options={ON_OFF} onChange={(dynamic) => onCrosshair({ dynamic })} />),
      row("سبک تی", "خط بالایی را حذف می‌کند.", <Choice value={crosshair.tStyle} options={ON_OFF} onChange={(tStyle) => onCrosshair({ tStyle })} />),
      row("رنگ هنگام نشانه‌گیری", "رنگ نشانه‌گیر هنگام قرار گرفتن روی یک شیء قابل استفاده.", <Swatches value={crosshair.focusColor} onChange={(focusColor) => onCrosshair({ focusColor })} />),
    ];
  } else {
    rows = [
      ...state.signs.map((sign) =>
        row(
          `تصویر برای ${sign.label.toLowerCase()}`,
          "تصویر شما را بدون برش روی تابلوی مقابل چهره این فرد قرار می‌دهد. تصویر فقط روی همین دستگاه باقی می‌ماند.",
          <span className="option-buttons">
            <label className="file">
              {sign.custom ? "تغییر" : "انتخاب"}
              <input type="file" accept="image/*" onChange={onPicture(sign.id)} />
            </label>
            {sign.custom && (
              <button className="quiet" onClick={() => engine.resetSignPicture(sign.id)}>تصویر اصلی</button>
            )}
          </span>,
        ),
      ),
      row(
        "مدل شخصیت",
        "هر دو شخصیت را با فایل سه‌بعدی خود جایگزین کنید. فایل‌های همراه مدل نیز باید هم‌زمان انتخاب شوند. همچنین می‌توانید فایل‌ها را روی صفحه رها کنید.",
        <label className="file">بارگذاری مدل سه‌بعدی<input type="file" accept=".glb,.gltf,.bin,.png,.jpg,.jpeg,.webp,.ktx2" multiple onChange={(e) => e.target.files?.length && void engine.loadCharacterFiles(e.target.files)} />
        </label>,
      ),
      ...(state.clips.length
        ? [row("پویانمایی شخصیت", "انتخاب پویانمایی اجراشده برای شخصیت‌ها.", <Choice value={state.clipIndex} options={state.clips.map((name, i) => ({ value: i, label: name }))} onChange={(i) => engine.selectClip(i)} />)]
        : []),
      row("تنظیم قد شخصیت روی ۱٫۷۵ متر", "اندازه مدلی را که با ابعاد نادرست خروجی گرفته شده اصلاح می‌کند.", <Choice value={state.autoScale} options={ON_OFF} onChange={(v) => engine.setAutoScale(v)} />),
      row("نگه داشتن بازیکن در اتاق", "با خاموش کردن این گزینه می‌توانید از در باز خارج شوید.", <Choice value={state.confineToRoom} options={ON_OFF} onChange={(v) => engine.setConfineToRoom(v)} />),
      row("نمایش محدوده برخورد", "تمام جعبه‌های برخورد را نمایش می‌دهد. همچنین کلید ` را برای نمایش جزئیات بیشتر.", <Choice value={state.debug} options={ON_OFF} onChange={(v) => engine.setDebug(v)} />),
    ];
  }

  return (
    <div className="options" role="dialog" aria-label="تنظیمات">
      <div className="options-frame">
        <header>
          <span>تنظیمات</span>
          <h1>{info.label}</h1>
        </header>
        <div className="options-body">
          <nav className="options-tabs" aria-label="دسته‌بندی‌ها">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                aria-current={c.id === category || undefined}
                onClick={() => {
                  setCategory(c.id);
                  setHelp("");
                }}
              >
                {c.label}
              </button>
            ))}
          </nav>
          <div className="options-rows" onMouseLeave={() => setHelp("")}>
            {rows}
          </div>
        </div>
        <footer>
          <p className="options-help">{help || info.help}</p>
          <span className="options-keys">
            <kbd>Q</kbd>
            <kbd>E</kbd> دسته‌بندی ·{" "}
            <button className="quiet" onClick={onBack} autoFocus>بازگشت<kbd>Esc</kbd>
            </button>
          </span>
        </footer>
      </div>
    </div>
  );
}

/** ◀ value ▶. The left and right arrows step it while it has focus. */
function Choice<T>({ value, options, onChange }: { value: T; options: ReadonlyArray<{ value: T; label: string }>; onChange: (v: T) => void }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  const step = (d: number) => onChange(options[(i + d + options.length) % options.length].value);
  return (
    <div
      className="choice"
      onKeyDown={(e) => {
        if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
          e.preventDefault();
          step(e.code === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <button aria-label="قبلی" onClick={() => step(-1)}>
        ◀
      </button>
      <span>{options[i]?.label}</span>
      <button aria-label="بعدی" onClick={() => step(1)}>
        ▶
      </button>
    </div>
  );
}

function Bar({ value, min, max, step, format = (v) => String(v), onChange }: { value: number; min: number; max: number; step: number; format?: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <div className="bar-control">
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} />
      <b>{format(value)}</b>
    </div>
  );
}

function Swatches({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="swatches">
      {COLOURS.map((c) => (
        <button key={c} aria-label={c} aria-pressed={c.toLowerCase() === value.toLowerCase()} style={{ background: c }} onClick={() => onChange(c)} />
      ))}
      <input type="color" aria-label="هر رنگی" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
