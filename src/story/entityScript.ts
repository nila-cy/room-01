import type { Script } from "./dialogue";
import { tossCoin } from "./quantum";
import type { AccusedId, Place } from "./sites";
import { hasEvidence, type StoryState } from "./state";

/**
 * Room 01, first act, from the story flowchart: the entity claims Rowan's
 * sister was murdered by one of the two accused and offers him revenge; he
 * questions it about both of them; he picks where to investigate, and the
 * entity overrides him with a coin toss (heads, the boyfriend's house;
 * tails, the research lab).
 *
 * Back with evidence, the trial: the entity demands a verdict. Rowan can
 * name one of the accused (and must then shoot him), refuse and be killed
 * in their place, or challenge the evidence, which buys a round at the
 * other site. With both sites in the journal the evidence contradicts
 * itself; confronted with that, the entity admits it built the whole case,
 * and the sister, and Rowan chooses again knowing it. Putting the gun down
 * and holding his nerve lets all three of them go.
 *
 * The entity is a bored 4D being: sassy, deranged, borderline psychopathic.
 * Lines about the sister are deliberately vague about her - her face is the
 * thing Rowan cannot quite remember - because the final reveal is that he
 * never had one.
 */

/** Where a conversation with the entity starts, given how far the story has got. */
export function entityStart(s: StoryState): string {
  if (s.act === "trial") return "trial";
  if (s.act === "execution") return "execution";
  if (s.act === "revealed") return "revealed";
  if (s.act === "released" || s.act === "ended") return "gone";
  if (s.destination) return "waiting";
  return s.met ? "again" : "intro";
}

/**
 * The two key clues that cannot both be true: the house says she died there
 * at 23:40 on the 14th, the lab says she badged into Lab 2 at the same minute.
 */
export const CONTRADICTION = ["living-room:Mantel_Clock", "reception:Badge_Log"] as const;

export function contradiction(s: StoryState): boolean {
  return CONTRADICTION.every((id) => hasEvidence(s, id));
}

const WORDS = ["صفر", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه", "ده", "یازده"];

/** What the coin really was: Moth's measurement, or the entity admitting it flipped it itself. */
function measured(s: StoryState): string {
  const p = s.coinProof;
  if (!p || p.source !== "moth") return "این یکی را خودم پرتاب کردم. جهان تو در پاسخ دادن کند بود.";
  const won = s.coin === "heads" ? p.heads : p.tails;
  return `${WORDS[won] ?? won} از ${WORDS[p.shots]?.toLowerCase() ?? p.shots}. یک کیوبیت، هر دو سوی سکه به‌طور هم‌زمان، تا وقتی که نگاه کردم.`;
}

function otherPlace(s: StoryState): Place {
  return s.rounds[0] === "house" ? "lab" : "house";
}

/** Name the accused; the gun will fire on him. Where the verdict came from is where reconsidering returns. */
function condemn(s: StoryState, who: AccusedId): void {
  s.accused = who;
  s.verdictFrom = s.act === "revealed" ? "revealed" : "trial";
  s.act = "execution";
  s.request = { kind: "execute" };
}

function reconsider(s: StoryState): void {
  s.act = s.verdictFrom ?? "trial";
  s.accused = null;
  s.request = { kind: "stand-down" };
}

const PLACE_NAME: Record<Place, string> = { house: "خانه دوست‌پسر", lab: "آزمایشگاه پژوهشی" };

export const ENTITY_SCRIPT: Script<StoryState> = {
  intro: {
    speaker: "موجود",
    text: "روآن لنگدن. بالاخره بیدار شدی. داشتم حوصله‌ام سر می‌رفت؛ بهتر است ندانی وقتی حوصله‌ام سر می‌رود چه کارهایی می‌کنم.",
    enter: (s) => {
      s.met = true;
    },
    choices: [
      { label: "تو کیستی؟", next: "who", pick: (s) => void (s.asked.who = true) },
      { label: "من کجا هستم؟", next: "where", pick: (s) => void (s.asked.where = true) },
      { label: "این دو نفر چه کسانی هستند؟", next: "claim" },
    ],
  },

  again: {
    speaker: "موجود",
    text: "باز هم برگشتی؟ هنوز بسته‌اند. بررسی کردم؛ دوبار. از داخل.",
    next: (s) => (s.asked.boyfriend || s.asked.coworker ? "offer" : "claim"),
  },

  who: {
    speaker: "موجود",
    text: "تصور کن بیرون یک جعبه ایستاده‌ای و همه طرف‌هایش را هم‌زمان می‌بینی، حتی داخلش را. من همانم و تو جعبه‌ای. چهار بُعد، عزیزم. تو طرحی هستی که می‌توانم تا بزنم.",
    choices: [
      { label: "من کجا هستم؟", next: "where", when: (s) => !s.asked.where, pick: (s) => void (s.asked.where = true) },
      { label: "چرا اینجا هستم؟", next: "claim" },
    ],
  },

  where: {
    speaker: "موجود",
    text: "یک اتاق. اگر بخواهیم احساساتی شویم، اتاق خودت. هیچ‌کس از آن بیرون نمی‌رود، مگر اینکه من او را از آن تا بزنم و بیرون بیندازم.",
    choices: [
      { label: "تو کیستی؟", next: "who", when: (s) => !s.asked.who, pick: (s) => void (s.asked.who = true) },
      { label: "چرا اینجا هستم؟", next: "claim" },
    ],
  },

  claim: {
    speaker: "موجود",
    text: "چون خواهرت مرده است. به قتل رسیده. و یکی از این دو نفر این کار را کرده. سمت چپ دوست‌پسرش است و سمت راست همکارش. سلام کن؛ نمی‌توانند جوابت را بدهند.",
    next: "offer_revenge",
  },

  offer_revenge: {
    speaker: "موجود",
    text: "پس این هم هدیه من: فرصتی برای انتقام. بفهم کدام‌یک مقصر است تا اجازه بدهم کاری را انجام دهی که آدم‌های داغ‌دیده فقط خوابش را می‌بینند. هرچه می‌خواهی بپرس؛ عاشق سؤال‌ام و جواب همه را می‌دانم.",
    next: "offer",
  },

  offer: {
    speaker: "موجود",
    text: "خب؟ بپرس.",
    choices: [
      { label: "درباره دوست‌پسر بگو.", next: "boyfriend", seen: (s) => s.asked.boyfriend, pick: (s) => void (s.asked.boyfriend = true) },
      { label: "درباره همکارش بگو.", next: "coworker", seen: (s) => s.asked.coworker, pick: (s) => void (s.asked.coworker = true) },
      { label: "روی چه چیزی کار می‌کرد؟", next: "research", seen: (s) => s.asked.research, pick: (s) => void (s.asked.research = true) },
      { label: "چه اتفاقی برای او افتاد؟", next: "sister", seen: (s) => s.asked.sister, pick: (s) => void (s.asked.sister = true) },
      { label: "چطور بفهمم کدام‌یک بوده؟", next: "choose" },
    ],
  },

  boyfriend: {
    speaker: "موجود",
    text: "سه سال با هم بودند. عشقش را پر سر و صدا نشان می‌داد و آزارش را در سکوت. همسایه‌ها صداهایی را از پشت دیوار می‌شنیدند. هیچ‌کس در نزد و هیچ‌کس هیچ‌وقت در نمی‌زند.",
    next: "offer",
  },

  coworker: {
    speaker: "موجود",
    text: "یک آزمایشگاه، یک میز و یک دستاورد مشترک. ایده از او بود و دست‌های همکارش روی تجهیزات. وقتی مقاله منتشر شد، نام او دوم بود. دوم، روآن. بعضی مردها هرگز از دوم بودن عبور نمی‌کنند.",
    next: "offer",
  },

  research: {
    speaker: "موجود",
    text: "کیوبیت‌ها؛ میلیون‌ها کیوبیت پایدار و انباشته، آن‌قدر ارزان که بتوان آن‌ها را در کارخانه ساخت. او راهش را پیدا کرده بود. می‌دانی ارزشش چقدر است؟ همه‌چیز. آدم‌ها برای چیزهایی بسیار کم‌ارزش‌تر از همه‌چیز هم کشته شده‌اند.",
    next: "offer",
  },

  sister: {
    speaker: "موجود",
    text: "هوم. خاطراتت از او کمی مبهم است، نه؟ صدایش، چهره‌اش. اندوه چنین کاری می‌کند؛ بیشتر وقت‌ها.",
    next: "offer",
  },

  choose: {
    speaker: "موجود",
    text: "مدرک‌ها در یکی از دو مکان هستند: خانه او یا آزمایشگاهشان. یکی را انتخاب کن.",
    choices: [
      { label: "خانه دوست‌پسر.", next: "override", pick: (s) => void (s.picked = "house") },
      { label: "آزمایشگاه پژوهشی.", next: "override", pick: (s) => void (s.picked = "lab") },
    ],
  },

  override: {
    speaker: "موجود",
    text: "انتخاب خوبی است. انتخاب وحشتناکی است. در واقع بی‌اهمیت است، چون قرار است سکه بیندازم.",
    next: "toss",
  },

  toss: {
    speaker: "موجود",
    text: (s) => {
      const place: Place = s.coin === "heads" ? "house" : "lab";
      const call = s.coin === "heads" ? "شیر." : "خط.";
      const where = place === "house" ? "خانه دوست‌پسر. سعی کن به چیزی که نمی‌خواهی به یاد بیاوری دست نزنی." : "آزمایشگاه. مراقب تجهیزات باش؛ بعضی‌هایشان هنوز وزوز می‌کنند.";
      const agree = s.picked === place ? "عجب! جهان با تو موافق است. هیچ‌وقت چنین کاری نمی‌کند." : "آن چیزی نبود که می‌خواستی؟ هیچ‌چیز هیچ‌وقت نیست.";
      return `${call} ${measured(s)} ${where} ${agree}`;
    },
    enter: (s) => {
      // Flipped here rather than a line earlier, so Moth's measurement has as long as possible to land.
      const { coin, ...proof } = tossCoin();
      s.coin = coin;
      s.coinProof = proof;
      const destination: Place = s.coin === "heads" ? "house" : "lab";
      s.destination = destination;
      // Even walking away mid-sentence does not get Rowan out of it.
      s.request = { kind: "travel", to: destination };
    },
    choices: [{ label: "...Fine.", next: "send_off" }],
  },

  send_off: {
    speaker: "موجود",
    text: (s) => `پس برو. ${s.destination ? PLACE_NAME[s.destination] : "جایی نامعلوم"} منتظرت است. با چیزی برگرد که ارزش کشتن داشته باشد.`,
  },

  // --- the trial ------------------------------------------------------------------
  trial: {
    speaker: "موجود",
    text: (s) =>
      s.rounds.length > 1
        ? "دو مکان کامل در اختیارت بود و هنوز با همان قیافه ایستاده‌ای. خب؟ کار چه کسی بود؟"
        : "بازگشتی، با جیب‌هایی پر از زندگی دیگران. خب؟ کار چه کسی بود؟",
    choices: [
      { label: "اول می‌خواهم از آن‌ها بازجویی کنم.", next: "trial_question" },
      { label: "تصمیمم را گرفته‌ام.", next: "verdict" },
    ],
  },

  trial_question: {
    speaker: "موجود",
    text: "بفرما. دهانشان را به آن‌ها برگرداندم. همان حرف‌هایی را می‌زنند که همه می‌زنند.",
  },

  verdict: {
    speaker: "موجود",
    text: (s) => (s.act === "revealed" ? "یکی را انتخاب کن؛ وگرنه من تو را انتخاب می‌کنم." : "پس بگو. کدام‌یک از آن‌ها او را کشت؟"),
    choices: [
      { label: "دوست‌پسر.", next: "confirm_boyfriend" },
      { label: "همکار.", next: "confirm_coworker" },
      { label: "هیچ‌کس را نمی‌کشم.", next: "refuse", when: (s) => s.act !== "revealed" },
      { label: "پس من را انتخاب کن.", next: "refuse", when: (s) => s.act === "revealed" },
      { label: "هیچ‌کدام از این‌ها چیزی را ثابت نمی‌کند.", next: "challenge", when: (s) => s.act === "trial" && s.rounds.length === 1 },
      { label: "داستانت با هم جور درنمی‌آید.", next: "contradiction", when: (s) => s.act === "trial" && contradiction(s) },
      { label: "اسلحه را زمین می‌گذارم.", next: "hold", when: (s) => s.act === "revealed" },
      { label: "هنوز نه.", next: "not_yet" },
    ],
  },

  not_yet: {
    speaker: "موجود",
    text: "عجله نکن. من تمام وقت دنیا را دارم؛ اما تو، برعکس، وقت چندانی نداری.",
  },

  confirm_boyfriend: {
    speaker: "موجود",
    text: "او. همان پر سر و صدا. مطمئنی؟ وقتی انجام شود، دیگر انجام شده است؛ تقریباً.",
    choices: [
      { label: "بله، خودش.", next: "sentence", pick: (s) => condemn(s, "boyfriend") },
      { label: "نه، صبر کن.", next: "verdict" },
    ],
  },

  confirm_coworker: {
    speaker: "موجود",
    text: "او. همان باهوش. مطمئنی؟ وقتی انجام شود، دیگر انجام شده است؛ تقریباً.",
    choices: [
      { label: "بله، خودش.", next: "sentence", pick: (s) => condemn(s, "coworker") },
      { label: "نه، صبر کن.", next: "verdict" },
    ],
  },

  sentence: {
    speaker: "موجود",
    text: "پس انجامش بده. اسلحه در دست توست، روآن؛ تمام این مدت در دستت بوده. فقط یک گلوله. من نگهش می‌دارم؛ همین حالا هم خیلی بی‌حرکت است.",
  },

  execution: {
    speaker: "موجود",
    text: "خب؟ قرار نیست خودش را باز کند.",
    choices: [
      { label: "نظرم عوض شد.", next: "reconsider", pick: reconsider },
      { label: "یک لحظه به من فرصت بده.", next: "not_yet" },
    ],
  },

  reconsider: {
    speaker: "موجود",
    text: "واقعاً؟ چه خسته‌کننده. بسیار خب، دوباره انتخاب کن.",
    next: "verdict",
  },

  refuse: {
    speaker: "موجود",
    text: "اوه، این کار را می‌کنی؛ یا من می‌کنم. یکی از این اتاق درون یک جعبه بیرون می‌رود، عزیزم، و برایم فرقی ندارد چه کسی باشد.",
    choices: [
      { label: "پس بگذار من باشم.", next: "rowan" },
      { label: "...بگذار فکر کنم.", next: "verdict" },
    ],
  },

  rowan: {
    speaker: "موجود",
    text: "...شجاعانه است. احمقانه، اما شجاعانه. چشم‌هایت را ببند، روآن. درد ندارد؛ خب، نه برای مدت طولانی.",
    enter: (s) => {
      s.request = { kind: "ending", ending: "rowan" };
    },
  },

  challenge: {
    speaker: "موجود",
    text: (s) => `یک شکاک! چه تازگی دل‌پذیری. بسیار خب، یک دور دیگر در ${PLACE_NAME[otherPlace(s)]}. و روآن؟ دوبار دست خالی برنگرد.`,
    enter: (s) => {
      s.request = { kind: "travel", to: otherPlace(s) };
    },
  },

  // --- the twist ------------------------------------------------------------------
  contradiction: {
    speaker: "روآن",
    text: "ساعت خانه او در روز چهاردهم، بیست دقیقه مانده به دوازده متوقف شد. کارت ورود او هم در همان روز و همان ساعت، درِ آزمایشگاه را باز کرد. هر دو را به یاد دارم. او که نمی‌توانسته دو بار مرده باشد.",
    next: "twist_noticed",
  },

  twist_noticed: {
    speaker: "موجود",
    text: "...اوه. متوجه شدی. کنجکاو بودم ببینم می‌فهمی یا نه.",
    next: "twist_tampered",
  },

  twist_tampered: {
    speaker: "موجود",
    text: "بله، چند چیز را جابه‌جا کردم؛ یک ساعت، یک کارت و یکی دو خاطره. خیلی آسان است. درون همه شما آن‌قدر نرم و آسیب‌پذیر است.",
    choices: [{ label: "با من چه کار کردی؟", next: "twist_sister" }],
  },

  twist_sister: {
    speaker: "موجود",
    text: "من خواهری به تو دادم. دوستش داری؟ او را از تکه‌هایی از آدم‌های دیگر ساختم. خنده‌اش متعلق به زنی در اتوبوسی در سال ۲۰۰۹ است. چهره‌اش را هیچ‌وقت کامل نکردم؛ برای همین نمی‌توانی آن را ببینی.",
    // Her photograph comes apart into a stranger's while it says so.
    image: "sister-morph",
    choices: [{ label: "پس چه کسی او را کشت؟", next: "twist_nobody" }],
  },

  twist_nobody: {
    speaker: "موجود",
    text: "هیچ‌کس. اصلاً کسی نبود که کشته شود. آن دو هرگز تو را ندیده‌اند. اندوه یک دوست‌پسر را در وجود یکی گذاشتم و کینه یک همکار را در دیگری؛ خواهری هم به تو دادم و همه‌تان را به جان هم انداختم. خودشان هم باور کرده‌اند. از آن‌ها بپرس.",
    enter: (s) => {
      s.act = "revealed";
    },
    next: "twist_offer",
  },

  twist_offer: {
    speaker: "موجود",
    text: "پس هیچ‌کس گناهکار نیست، هیچ‌کس نمرده و من هنوز حوصله‌ام سر رفته. پیشنهادم پابرجاست.",
    next: "verdict",
  },

  revealed: {
    speaker: "موجود",
    text: "هنوز تصمیم نگرفته‌ای؟ یادت باشد هیچ‌کس کاری نکرده. پس باید تصمیم‌گیری آسان‌تر باشد.",
    next: "verdict",
  },

  // --- the gun goes down ----------------------------------------------------------
  hold: {
    speaker: "موجود",
    text: "اسلحه را بردار.",
    choices: [
      { label: "No.", next: "hold_threat" },
      { label: "...بسیار خب.", next: "verdict" },
    ],
  },

  hold_threat: {
    speaker: "موجود",
    text: "می‌توانم تو را از داخل به بیرون تا بزنم، روآن. زنده می‌مانی و تک‌تک چین‌ها را حس می‌کنی.",
    choices: [
      { label: "پس انجامش بده.", next: "released" },
      { label: "...بسیار خب.", next: "verdict" },
    ],
  },

  released: {
    speaker: "موجود",
    text: "...اصلاً سرگرم‌کننده نیستی. بسیار خب، بروید؛ همه‌تان. اندوه قرضی‌تان را هم با خود ببرید؛ دیگر به دردم نمی‌خورد.",
    enter: (s) => {
      s.act = "released";
      s.request = { kind: "release" };
    },
  },

  gone: {
    speaker: "موجود",
    text: "بروید، پیش از آنکه دوباره علاقه‌مند شوم.",
  },

  waiting: {
    speaker: "موجود",
    text: (s) => `هنوز اینجایی؟ ${s.destination ? PLACE_NAME[s.destination] : "جایی نامعلوم"} خودش را جست‌وجو نمی‌کند. البته شاید هم بکند؛ هنوز تصمیم نگرفته‌ام.`,
  },
};
