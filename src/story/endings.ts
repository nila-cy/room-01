import type { EndingId, StoryState } from "./state";

export type EndingView = { id: EndingId; number: number; title: string; text: string[] };

/**
 * The four endings. Executing either accused is never confirmed as right or
 * wrong, before the reveal or after it; the only difference the reveal makes
 * is that Rowan knew. Only the walk-away ending leaves through the door.
 */
export function endingFor(id: EndingId, s: StoryState): EndingView {
  const knew = s.verdictFrom === "revealed";
  switch (id) {
    case "boyfriend":
    case "coworker": {
      const who = id === "boyfriend" ? "دوست‌پسر" : "همکار";
      return {
        id,
        number: id === "boyfriend" ? 1 : 2,
        title: id === "boyfriend" ? "دوست‌پسر" : "همکار",
        text: [
          "صدای شلیک در اتاقی کوچک بسیار بلند می‌پیچد.",
          knew
            ? `می‌دانستی. موجود به تو گفته بود کسی برای انتقام گرفتن وجود ندارد، اما با این حال ${who} را شلیک کردی؛ چون بالاخره باید کسی مقصر می‌بود.`
            : `موجود آرام دست می‌زند و پیش از محو شدن پژواک ناپدید می‌شود. هرگز نمی‌فهمی آیا ${who} این کار را کرده بود یا نه؛ حتی نمی‌فهمی اصلاً چنین قتلی رخ داده بود یا نه.`,
          "تا پایان عمر، هر روز خواهرت را به یاد می‌آوری؛ اما چهره‌اش هرگز به خاطرت نمی‌آید.",
        ],
      };
    }
    case "rowan":
      return {
        id,
        number: 3,
        title: "روآن",
        text: [
          "چشمانت را می‌بندی. چیزی تا می‌خورد.",
          "آن دو نفر روی صندلی‌ها، صبح روز بعد در تخت‌های خود بیدار می‌شوند؛ با سردرد و احساسی که انگار شخص مهمی را فراموش کرده‌اند.",
          "هیچ‌کس هرگز نمی‌فهمد چه بر سر روآن لنگدن آمد. هیچ‌کس هم جست‌وجو نمی‌کند. حقیقت اینکه آیا کسی در آن اتاق کشته شده یا نه، همراه تو می‌ماند.",
        ],
      };
    case "walk-away":
      return {
        id,
        number: 4,
        title: "در",
        text: [
          "راهرو بیش از حد معمول ادامه پیدا می‌کند و ناگهان پایان می‌یابد. بیرون، صبح شده و باران می‌بارد.",
          "هنوز خواهرت را به یاد داری: کتری، بحث‌ها و تماس تلفنی بیست دقیقه مانده به دوازده. هرگز نخواهی فهمید که هیچ‌کدام واقعاً اتفاق افتاده‌اند یا نه.",
          "با این حال به راه رفتن ادامه می‌دهی.",
        ],
      };
  }
}

/** For the title screen's list of endings found. */
export const ENDING_TITLES: Record<EndingId, string> = {
  boyfriend: "دوست‌پسر",
  coworker: "همکار",
  rowan: "روآن",
  "walk-away": "در",
};

export const ENDING_ORDER: readonly EndingId[] = ["boyfriend", "coworker", "rowan", "walk-away"];
