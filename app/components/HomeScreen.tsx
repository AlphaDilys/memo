"use client";

import Link from "next/link";
import { useState } from "react";
import { CardHeader } from "./CardHeader";
import { Chip } from "./Chip";
import { Icon } from "./Icon";
import { useMemos } from "../lib/store";
import { MemoItem } from "./MemoItem";

const FILTERS = ["전체", "업무", "개인", "아이디어"] as const;

export function HomeScreen() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("전체");

  const { memos, ready, error } = useMemos();
  const visible = memos.filter((m) => filter === "전체" || m.category === filter);
  const pinned = visible.filter((m) => m.pinned);
  const recent = visible.filter((m) => !m.pinned);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface-page px-space-16 pt-space-64">
      <main className="flex flex-1 flex-col gap-space-16">
        <header className="flex flex-col gap-space-8 px-space-8">
          <p className="text-caption-md text-text-secondary">10월 30일 금요일</p>
          <h1 className="text-heading-xl text-text-primary">
            오늘까지 메모를
            <br />
            <span className="text-primary">{ready ? memos.length : 0}개</span> 남겼어요
          </h1>
        </header>

        <div className="flex gap-space-8 overflow-x-auto px-space-4">
          {FILTERS.map((label) => (
            <Chip
              key={label}
              label={label}
              selected={filter === label}
              onClick={() => setFilter(label)}
            />
          ))}
        </div>

        {error && (
          <p className="px-space-8 text-body-sm text-text-secondary">
            메모를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
        )}

        {pinned.length > 0 && (
          <section className="overflow-clip rounded-xl bg-surface-card py-space-8">
            <CardHeader title="고정한 메모" pin />
            {pinned.map((m) => (
              <MemoItem key={m.id} {...m} />
            ))}
          </section>
        )}

        {recent.length > 0 && (
          <section className="overflow-clip rounded-xl bg-surface-card py-space-8">
            <CardHeader title="최근 메모" action />
            {recent.map((m) => (
              <MemoItem key={m.id} {...m} />
            ))}
          </section>
        )}
      </main>

      <div className="sticky bottom-0 bg-surface-page pb-space-34 pt-space-16">
        <Link
          href="/write"
          className="flex h-14 w-full items-center justify-center gap-space-8 rounded-md bg-primary px-space-24 text-button-md text-text-on-primary"
        >
          <Icon name="plus" />
          새 메모 쓰기
        </Link>
      </div>
    </div>
  );
}
