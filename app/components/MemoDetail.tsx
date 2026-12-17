import Link from "next/link";
import type { Block, Inline, Memo, MemoColor } from "../lib/memos";
import { Icon, type IconName } from "./Icon";

const BADGE: Record<MemoColor, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  green: "bg-label-green-soft text-label-green",
  orange: "bg-label-orange-soft text-label-orange",
  pink: "bg-label-pink-soft text-label-pink",
};

const ICON_BUTTON =
  "flex size-10 items-center justify-center rounded-sm text-text-primary";

function Parts({ parts }: { parts: Inline[] }) {
  return parts.map((p, i) =>
    typeof p === "string" ? (
      p
    ) : (
      <strong key={i} className="font-bold text-text-primary">
        {p.b}
      </strong>
    ),
  );
}

function BodyBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="text-title-lg text-text-primary">{block.text}</h2>;
    case "h3":
      return <h3 className="text-title-md text-text-primary">{block.text}</h3>;
    case "p":
      return (
        <p
          className={`text-body-md ${
            block.tone === "primary" ? "text-text-primary" : "text-text-secondary"
          }`}
        >
          <Parts parts={block.parts} />
        </p>
      );
    case "list":
      return (
        <ul className="flex flex-col gap-space-4 text-body-md text-text-secondary">
          {block.items.map((item) => (
            <li key={item} className="flex gap-space-8">
              <span aria-hidden>•</span>
              <span className="min-w-0 flex-1">{item}</span>
            </li>
          ))}
        </ul>
      );
  }
}

function IconButton({ icon, label }: { icon: IconName; label: string }) {
  return (
    <button type="button" aria-label={label} className={ICON_BUTTON}>
      <Icon name={icon} />
    </button>
  );
}

export function MemoDetail({ memo }: { memo: Memo }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-space-16 bg-surface-page px-space-16 pt-space-64">
      <nav className="flex items-center justify-between">
        <Link href="/" aria-label="뒤로가기" className={ICON_BUTTON}>
          <Icon name="chevron-left" />
        </Link>
        <div className="flex gap-space-4">
          <IconButton icon="pin-24" label="고정" />
          <IconButton icon="share" label="공유" />
          <IconButton icon="more" label="더보기" />
        </div>
      </nav>

      <main className="flex flex-1 flex-col gap-space-12 rounded-xl bg-surface-card px-space-20 py-space-24">
        <div className="flex items-center gap-space-8">
          <span
            className={`flex h-[26px] items-center rounded-full px-space-8 text-caption-sm ${BADGE[memo.color]}`}
          >
            {memo.category}
          </span>
          <span className="text-caption-md text-text-secondary">{memo.dateLong}</span>
        </div>
        <h1 className="text-heading-lg text-text-primary">{memo.title}</h1>
        <hr className="h-px border-0 bg-border-default" />
        <div className="flex flex-col gap-space-12">
          {memo.body.map((block, i) => (
            <BodyBlock key={i} block={block} />
          ))}
        </div>
      </main>

      <div className="sticky bottom-0 bg-surface-page pb-space-34 pt-space-16">
        <button
          type="button"
          className="flex h-14 w-full items-center justify-center rounded-md bg-primary px-space-24 text-button-md text-text-on-primary"
        >
          수정하기
        </button>
      </div>
    </div>
  );
}
