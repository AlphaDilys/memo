export type IconName =
  | "plus"
  | "note"
  | "pin"
  | "pin-24"
  | "chevron-right"
  | "chevron-left"
  | "share"
  | "more";

const SIZE: Record<IconName, number> = {
  plus: 20,
  note: 22,
  pin: 16,
  "pin-24": 24,
  "chevron-right": 16,
  "chevron-left": 24,
  share: 24,
  more: 24,
};

/** 아이콘 색은 글자색(currentColor)을 따른다. 색을 바꾸려면 text-* 토큰을 준다. */
export function Icon({ name }: { name: IconName }) {
  const size = SIZE[name];
  return (
    <span
      aria-hidden
      className="inline-block shrink-0 bg-current"
      style={{
        width: size,
        height: size,
        maskImage: `url(/icons/${name}.svg)`,
        maskRepeat: "no-repeat",
        maskSize: "contain",
        WebkitMaskImage: `url(/icons/${name}.svg)`,
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
      }}
    />
  );
}
