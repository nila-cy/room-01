const CONTROLS: ReadonlyArray<[string, string[]]> = [
  ["حرکت", ["W", "A", "S", "D"]],
  ["دویدن", ["Shift"]],
  ["خم شدن", ["Ctrl"]],
  ["پرش", ["Space"]],
  ["بررسی · گفتگو · باز کردن", ["E"]],
  ["چراغ‌قوه", ["L"]],
  ["دفترچه یادداشت", ["J"]],
  ["دستگاه (در خانه یا آزمایشگاه)", ["P"]],
  ["شلیک", ["کلیک"]],
  ["بارگذاری", ["R"]],
  ["نگاه به سلاح", ["F"]],
  ["برداشتن · غلاف کردن", ["1", "2"]],
  ["انتخاب گفتگو", ["1–9", "0"]],
  ["توقف", ["Esc"]],
];

/** The controls, one action per row, as a game's controls screen lists them. */
export function Keys() {
  return (
    <dl className="controls-table">
      {CONTROLS.map(([action, keys]) => (
        <div key={action}>
          <dt>{action}</dt>
          <dd>
            {keys.map((k) => (
              <kbd key={k}>{k}</kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
