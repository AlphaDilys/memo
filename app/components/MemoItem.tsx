import Link from "next/link";
import type { MemoColor } from "../lib/memos";
import { Icon } from "./Icon";

type MemoItemProps = {
  id: number;
  title: string;
  preview: string;
  date: string;
  color: MemoColor;
};

export const TILE: Record<MemoColor, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  green: "bg-label-green-soft text-label-green",
  orange: "bg-label-orange-soft text-label-orange",
  pink: "bg-label-pink-soft text-label-pink",
};

export function MemoItem({ id, title, preview, date, color }: MemoItemProps) {
  return (
    <Link
      href={`/memos/${id}`}
      className="flex h-[72px] w-full items-center gap-space-16 px-space-20 py-space-12 text-left"
    >
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-sm ${TILE[color]}`}
      >
        <Icon name="note" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-space-4">
        <span className="text-title-md text-text-primary">{title}</span>
        <span className="truncate text-body-sm text-text-secondary">{preview}</span>
      </span>
      <span className="shrink-0 text-caption-sm text-text-muted">{date}</span>
    </Link>
  );
}
