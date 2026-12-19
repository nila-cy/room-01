/**
 * The places the coin can send Rowan, as data: which rooms they have, how the
 * device can connect them, and which piece of evidence in each room the case
 * turns on. Geometry lives in src/engine; this file never imports three.js.
 *
 * Connections are not floor plans. The device "folds" the place, so each
 * configuration is a small graph of which doors lead where, and a room can
 * be cut off until the device is turned again. Configurations are authored
 * for now; the saved Moth Labyrinth run in docs/quantum-house/ is the
 * intended source once its doors can be guaranteed to stay reachable.
 */

export type Place = "house" | "lab";
export type AccusedId = "boyfriend" | "coworker";

export type Configuration = {
  id: string;
  name: string;
  hint: string;
  edges: readonly (readonly [string, string])[];
};

export type SiteDef = {
  id: Place;
  /** "خانه دوست‌پسر": loading screens and the status panel. */
  name: string;
  /** Whose place this is. */
  owner: AccusedId;
  rooms: readonly string[];
  roomNames: Readonly<Record<string, string>>;
  /** Where Rowan arrives, and where the device waits. */
  start: string;
  configurations: readonly Configuration[];
  /** The one piece of evidence in each room the case turns on, by interaction id. */
  keyClues: Readonly<Record<string, string>>;
  /** What Rowan remembers when he recalls a key clue, by interaction id. */
  memories: Readonly<Record<string, string>>;
  device: { name: string; intro: string; style: "brass" | "tablet" };
  /** Shown when the entity drops Rowan here. */
  arrival: string;
};

/** Said when Rowan recalls something that is not a key clue. */
export const VAGUE_MEMORY =
  "احساس آشنایی بازمی‌گردد، اما هیچ رویداد روشنی به یادم نمی‌آید. باید آنچه را می‌بینم از آنچه تصور می‌کنم به یاد دارم جدا نگه دارم.";

export const HOUSE: SiteDef = {
  id: "house",
  name: "خانه دوست‌پسر",
  owner: "boyfriend",
  rooms: ["living-room", "kitchen", "utility-room", "bedroom", "basement", "study"],
  roomNames: {
    "living-room": "اتاق نشیمن",
    kitchen: "Kitchen",
    "utility-room": "اتاق خدمات",
    bedroom: "Bedroom",
    basement: "Basement",
    study: "Study",
  },
  start: "living-room",
  configurations: [
    { id: "hearth", name: "۰۱ · کانون", hint: "اتاق‌های روزمره به هم نزدیک می‌شوند.", edges: [["living-room", "kitchen"], ["kitchen", "utility-room"]] },
    { id: "echo", name: "۰۲ · پژواک", hint: "طبقه بالا و پایین در تاریکی به هم می‌رسند.", edges: [["living-room", "bedroom"], ["bedroom", "basement"]] },
    { id: "paper", name: "۰۳ · کاغذ", hint: "رد تعمیرات را تا اسناد دنبال کن.", edges: [["basement", "study"], ["study", "utility-room"]] },
  ],
  keyClues: {
    "living-room": "living-room:Mantel_Clock",
    kitchen: "kitchen:Forgotten_Mug",
    "utility-room": "utility-room:Cleaning_Cupboard",
    bedroom: "bedroom:Broken_Frame",
    basement: "basement:Hunting_Rifle",
    study: "study:Repair_Receipts",
  },
  memories: {
    "living-room:Mantel_Clock": "صدای تیک‌تاک ساعتی را زیر فریادها، در شب چهاردهم، به یاد می‌آورم؛ و بعد سکوتش را. به یاد ندارم برای شنیدن آن در این اتاق بوده باشم.",
    "kitchen:Forgotten_Mug": "یک بار کسی از من خواست کتری را روشن کنم. درخواستش را به یاد دارم، اما چهره کسی را که آن را گفت نه.",
    "utility-room:Cleaning_Cupboard": "او گفت چفت زیرزمین باید تعمیر شود. آن زمان بهانه به نظر می‌رسید؛ شاید فقط یک تعمیر ساده بود.",
    "bedroom:Broken_Frame": "صدای بلند بحث، و بعد شکستن چیزی. هرگز ندیدم دست چه کسی به قاب برخورد کرد. به یاد آوردن یک صدا به معنای شاهد قتل بودن نیست.",
    "basement:Hunting_Rifle": "آن موجود او را خطرناک خواند. به یاد دارم جعبه‌ای بلند حمل می‌کرد، اما صدای شلیکی را به یاد نمی‌آورم.",
    "study:Repair_Receipts": "ردهای پایین شبیه خون به نظر می‌رسیدند. این رسیدها توضیح دیگری ارائه می‌کنند. آن قطعیت متعلق به موجود بود، نه مدارک.",
  },
  device: {
    name: "دستگاه برنجی",
    style: "brass",
    intro: "با چرخاندن صفحه، خانه به چیدمانی تازه تا می‌خورد. دفترچه‌ات حفظ می‌شود. هر چیدمان به خاطر سپرده می‌شود؛ هرگاه دری به جایی راه نداشت، یکی را بازیابی کن.",
  },
  arrival: "خانه دوست‌پسر. دستگاهی برنجی کنار دری که از آن وارد شدی وزوز می‌کند.",
};

export const LAB: SiteDef = {
  id: "lab",
  name: "آزمایشگاه پژوهشی",
  owner: "coworker",
  rooms: ["reception", "office", "cryostat", "server-room", "break-room"],
  roomNames: {
    reception: "Reception",
    office: "دفتر مشترک",
    cryostat: "آزمایشگاه ۲",
    "server-room": "اتاق سرورها",
    "break-room": "اتاق استراحت",
  },
  start: "reception",
  configurations: [
    { id: "day", name: "۰۱ · شیفت روز", hint: "درهایی که همه از آن‌ها استفاده می‌کنند.", edges: [["reception", "office"], ["office", "break-room"]] },
    { id: "night", name: "۰۲ · شیفت شب", hint: "مسیر ورود پس از ساعت کاری.", edges: [["reception", "cryostat"], ["cryostat", "server-room"]] },
    { id: "lockdown", name: "۰۳ · وضعیت قرنطینه", hint: "آنچه هنگام به صدا درآمدن هشدارها باز می‌ماند.", edges: [["break-room", "server-room"], ["server-room", "office"]] },
  ],
  keyClues: {
    reception: "reception:Badge_Log",
    office: "office:Draft_Paper",
    cryostat: "cryostat:Incident_Log",
    "server-room": "server-room:Deletion_Record",
    "break-room": "break-room:Whiteboard_Argument",
  },
  memories: {
    "reception:Badge_Log": "او روز چهاردهم، بیست دقیقه مانده به دوازده، با من تماس گرفت. گفت کارت ورودش را به دستگاه آزمایشگاه ۲ می‌زند. صدای بوق دستگاه را از پشت تلفن به یاد دارم.",
    "office:Draft_Paper": "او به من گفت که همکارش هرگز بابت مقاله او را نمی‌بخشد. گفتنش را به یاد دارم، اما چهره‌اش را هنگام گفتن آن نه.",
    "cryostat:Incident_Log": "صدای آژیری پشت صدای او فریاد می‌زد و او می‌گفت یخچال کوانتومی در حال خاموش شدن است. یا شاید کسی به من گفت که او چنین گفته؛ این دو در خاطرم یکسان‌اند.",
    "server-room:Deletion_Record": "او از همه‌چیز دو نسخه پشتیبان می‌گرفت و به این کارش افتخار می‌کرد. غرورش را به یاد دارم، اما نمی‌دانم نسخه‌های پشتیبان کجا رفتند.",
    "break-room:Whiteboard_Argument": "به یاد دارم که درباره این تخته می‌خندید؛ یا شاید گریه می‌کرد. در ذهن من صدای هر دو یکی است.",
  },
  device: {
    name: "تبلت دسترسی",
    style: "tablet",
    intro: "تبلتی متصل به کنترل‌کننده درهای ساختمان. هر برنامه‌ای که بارگذاری کند، مسیر درهای کارت‌خوان را تغییر می‌دهد. برنامه‌های اجراشده را به خاطر می‌سپارد؛ اگر دری به هیچ‌جا باز شد، یکی را دوباره بارگذاری کن.",
  },
  arrival: "آزمایشگاه پژوهشی. تبلت دسترسی کنار دری که از آن وارد شدی به دیوار وصل شده است.",
};

export const SITES: Readonly<Record<Place, SiteDef>> = { house: HOUSE, lab: LAB };
