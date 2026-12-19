import type { ChoiceDef, Script } from "./dialogue";
import type { AccusedId, Place } from "./sites";
import { hasEvidence, type StoryState } from "./state";

/**
 * The two accused, once the entity has "دهانشان را به آن‌ها برگرداند" (the
 * trial). Rowan can ask where they were and whether they did it, and put
 * each key clue from the journal to them. Each has an answer for the evidence
 * from their own place and a shrug for the other. After the reveal they are
 * as unsure of their memories as Rowan is of his.
 *
 * Every answer is consistent with innocence and none of them proves it:
 * the verdict is meant to stay the player's to make.
 */

type Accused = {
  speaker: string;
  /** Their own place, whose evidence they answer one by one. */
  place: Place;
  gagged: string;
  open: string;
  night: string;
  kill: string;
  /** Key clue id -> how Rowan puts it, and the answer. */
  evidence: Record<string, { ask: string; reply: string }>;
  /** Asked about the other place. */
  elsewhere: { ask: string; reply: string };
  after: string;
};

const ACCUSED: Record<AccusedId, Accused> = {
  boyfriend: {
    speaker: "دوست‌پسر",
    place: "house",
    gagged: "او به نواری که دهانش را بسته فشار می‌آورد. هرچه می‌خواهد بگوید، هنوز به کلمه تبدیل نشده است.",
    open: "روآن؟ روآن، خداروشکر. مرا از اینجا بیرون ببر. نمی‌دانم آن چیز چیست. نمی‌دانم چطور به اینجا آمده‌ام. خواهش می‌کنم.",
    night: "خانه بودم. در خانه بودم. با هم بحثمان شد، قبول؟ بحث کردیم و او رفت. کلیدهایش را برداشت و رفت؛ و این آخرین باری بود که دیدمش.",
    kill: "نه. دوستش داشتم. می‌دانم همیشه با او خوب رفتار نکردم. می‌دانم همسایه‌ها چه چیزهایی شنیدند؛ اما نه.",
    evidence: {
      "living-room:Mantel_Clock": {
        ask: "ساعت روی طاقچه‌ات بیست دقیقه مانده به دوازده متوقف شده بود.",
        reply: "آن ساعت ماه‌هاست از کار افتاده. باتری‌اش... مدام می‌خواستم درستش کنم. چهاردهم؟ نمی‌دانم کی متوقف شد؛ هیچ‌وقت نگاهش نکردم.",
      },
      "kitchen:Forgotten_Mug": {
        ask: "یک فنجان چای در آشپزخانه‌ات دارد سرد می‌شود.",
        reply: "مال من است. درستش می‌کنم و فراموشش می‌کنم. همیشه یادم می‌رود. او به خاطر همین به من می‌خندید.",
      },
      "utility-room:Cleaning_Cupboard": {
        ask: "یک نفر می‌خواست چفت زیرزمین تعمیر شود.",
        reply: "در زیرزمین بسته نمی‌شد. هفته‌ها از من خواست تعمیرش کنم. بالاخره انجامش دادم. همین.",
      },
      "bedroom:Broken_Frame": {
        ask: "قاب عکس اتاق خواب شکسته است.",
        reply: "من پرتش کردم؛ به دیوار، نه به سمت او. به این کارم افتخار نمی‌کنم. بعد از آن بیرون رفت و وقتی رفت حالش خوب بود.",
      },
      "basement:Hunting_Rifle": {
        ask: "یک تفنگ در زیرزمینت هست.",
        reply: "شکار می‌کنم؛ سالی دو بار با برادرم به شکار گوزن می‌رویم. از ماه نوامبر شلیک نکرده‌ام. برچسب و لوله‌اش را بررسی کن؛ هر چیزی را که می‌خواهی.",
      },
      "study:Repair_Receipts": {
        ask: "رنگ چوب، یک چفت و اتصالات لوله.",
        reply: "پله‌ها، زیرزمین و نشتی زیر سینک. رسیدها را نگه می‌دارم. نگه داشتن رسید که جرم نیست.",
      },
    },
    elsewhere: {
      ask: "آزمایشگاه او چه؟",
      reply: "هرگز داخلش نرفته‌ام. اجازه نمی‌داد. می‌گفت به چیزهایی دست می‌زنم که نمی‌فهمم؛ حق با او بود.",
    },
    after:
      "یادم هست. واقعاً یادم هست. پالتویش روی قلاب کنار در بود، آن... روآن، پالتویش چه رنگی بود؟ قلاب را می‌بینم، اما خود پالتو را نه.",
  },
  coworker: {
    speaker: "همکار",
    place: "lab",
    gagged: "او کاملاً بی‌حرکت مانده و از روی نوار دهانش به آن موجود نگاه می‌کند؛ درست مثل کسی که زنبوری را زیر نظر گرفته باشد.",
    open: "روآن، با دقت گوش کن؛ فکر نمی‌کنم وقت زیادی داشته باشیم. آن چیز انسان نیست. هرچه درباره من به تو گفته، عمدی بوده است.",
    night: "تا حدود ساعت ده در آزمایشگاه بودم، بعد به خانه رفتم. نیمه‌شب خواب بودم. تنها زندگی می‌کنم، پس نه، کسی نمی‌تواند این را تأیید کند.",
    kill: "او بهترین فیزیک‌دانی بود که با او کار کرده‌ام. چرا باید تنها کسی را که می‌توانست آن کار را تمام کند بکشم؟",
    evidence: {
      "reception:Badge_Log": {
        ask: "کارت ورود تو یک دقیقه پس از کارت او، درِ آزمایشگاه ۲ را باز کرده است.",
        reply: "شماره کارت من ۰۴۱۲ است و روز نهم آن را گم کردم. گزارش دادم، اما کسی غیرفعالش نکرد. هرکسی می‌توانست از آن استفاده کند؛ و یک نفر هم استفاده کرده است.",
      },
      "office:Draft_Paper": {
        ask: "نام او از پیش‌نویس خط خورده و نام تو اول آمده است.",
        reply: "من آن پیام روی تخته را نوشتم: اول نام او. واقعاً منظورم همین بود. هرگز به آن پیش‌نویس دست نزدم. همه اعضای گروه از آن خودکارهای سبز دارند؛ در بسته‌های پنجاه‌تایی فروخته می‌شوند.",
      },
      "cryostat:Incident_Log": {
        ask: "یک نفر شیر V7 را ساعت ۲۳:۵۲ باز کرده است.",
        reply: "وقتی لوله گرم می‌شود، شیر V7 خودبه‌خود باز می‌شود. دوبار گزارشش کردم. برچسب را بخوان. شرط می‌بستم همان هفته سامانه خاموش می‌شد.",
      },
      "server-room:Deletion_Record": {
        ask: "اطلاعات او از حساب مدیر سامانه حذف شده است.",
        reply: "حساب مدیر؟ رمز عبور روی یادداشتی چسبیده به قفسه سرورهاست. نیروهای خدماتی هم می‌توانستند از آن استفاده کنند. هرکس این کار را کرده، نوار پشتیبان را پیدا کن؛ هرکس آن نوار را داشته باشد، کارهای او را هم دارد.",
      },
      "break-room:Whiteboard_Argument": {
        ask: "\"ایده من.\" \"ایده ما.\"",
        reply: "بر سر آن مقاله با هم بحث کردیم؛ با صدای بلند. بعد رفتیم چیزی بنوشیم. کسانی که بر سر اعتبار علمی بحث می‌کنند قاتل نیستند، روآن؛ آن‌ها دانشگاهی‌اند.",
      },
    },
    elsewhere: {
      ask: "خانه او چه؟",
      reply: "هرگز آنجا نرفته‌ام. یک بار در شام همایش او را دیدم. از من خوشش نیامد؛ سرزنشش نمی‌کنم.",
    },
    after:
      "مدام تلاش می‌کنم ارائه او را به یاد بیاورم. تک‌تک اسلایدها را می‌بینم، اما نمی‌توانم به یاد بیاورم چه کسی کنارش ایستاده بود.",
  },
};

/** Where a conversation with one of the accused starts. */
export function accusedStart(id: AccusedId, s: StoryState): string {
  if (s.act === "intro" || s.act === "investigating") return `${id}:gagged`;
  if (s.act === "revealed" || s.act === "released") return `${id}:after`;
  return `${id}:open`;
}

function scriptFor(id: AccusedId): Script<StoryState> {
  const a = ACCUSED[id];
  const shown = (s: StoryState, key: string) => s.shown[id].includes(key);
  const mark = (key: string) => (s: StoryState) => {
    if (!s.shown[id].includes(key)) s.shown[id].push(key);
  };
  const otherPlace = (s: StoryState) => s.journal.some((e) => e.place !== a.place);

  const evidenceChoices: ChoiceDef<StoryState>[] = Object.entries(a.evidence).map(([key, e]) => ({
    label: e.ask,
    next: `${id}:${key}`,
    when: (s) => hasEvidence(s, key),
    seen: (s) => shown(s, key),
    pick: mark(key),
  }));

  // Every answer offers the same questions again, so Rowan can work through them in any order.
  const questions: ChoiceDef<StoryState>[] = [
    { label: "روز چهاردهم کجا بودی؟", next: `${id}:night`, seen: (s) => shown(s, "night"), pick: mark("night") },
    { label: "تو او را کشتی؟", next: `${id}:kill`, seen: (s) => shown(s, "kill"), pick: mark("kill") },
    ...evidenceChoices,
    { label: a.elsewhere.ask, next: `${id}:elsewhere`, when: otherPlace, seen: (s) => shown(s, "elsewhere"), pick: mark("elsewhere") },
    { label: "همین.", next: `${id}:leave` },
  ];

  const script: Script<StoryState> = {
    [`${id}:gagged`]: { speaker: a.speaker, text: a.gagged },
    [`${id}:open`]: { speaker: a.speaker, text: a.open, choices: questions },
    [`${id}:night`]: { speaker: a.speaker, text: a.night, choices: questions },
    [`${id}:kill`]: { speaker: a.speaker, text: a.kill, choices: questions },
    [`${id}:elsewhere`]: { speaker: a.speaker, text: a.elsewhere.reply, choices: questions },
    [`${id}:leave`]: { speaker: a.speaker, text: "روآن، هر کاری که آن موجود از تو می‌خواهد انجام دهی، هدفش همین است. به دلیلش فکر کن." },
    [`${id}:after`]: { speaker: a.speaker, text: a.after },
  };
  for (const [key, e] of Object.entries(a.evidence)) script[`${id}:${key}`] = { speaker: a.speaker, text: e.reply, choices: questions };
  return script;
}

export const ACCUSED_SCRIPT: Script<StoryState> = { ...scriptFor("boyfriend"), ...scriptFor("coworker") };
