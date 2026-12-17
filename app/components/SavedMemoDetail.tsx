"use client";

import Link from "next/link";
import { useMemoById } from "../lib/store";
import { MemoDetail } from "./MemoDetail";

/** Supabase에 저장된 메모의 상세 화면 */
export function SavedMemoDetail({ id }: { id: number }) {
  const { memo, ready, error } = useMemoById(id);

  if (memo) return <MemoDetail memo={memo} />;
  if (!ready) return <div className="min-h-dvh bg-surface-page" />;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center gap-space-16 bg-surface-page px-space-16">
      <p className="text-body-md text-text-secondary">
        {error ? "메모를 불러오지 못했어요." : "메모를 찾을 수 없어요."}
      </p>
      <Link href="/" className="text-label-md text-primary">
        홈으로
      </Link>
    </div>
  );
}
