"use client";

import { useEffect, useState } from "react";
import type { Block, Category, Inline, Memo, MemoColor } from "./memos";
import { getSupabase } from "./supabase";

/** Supabase `memos` 테이블의 한 행 */
type MemoRow = {
  id: number;
  title: string;
  category: Category;
  color: MemoColor;
  pinned: boolean;
  body: Block[];
  created_at: string;
};

export type NewMemo = {
  title: string;
  category: Category;
  color: MemoColor;
  body: Block[];
};

/** 쓰던 글(임시 저장)은 이 브라우저에만 둔다 */
export type Draft = {
  title: string;
  category: Category;
  color: MemoColor;
  html: string;
};

const DRAFT_KEY = "memo-draft";

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

function dayStart(ms: number) {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function firstText(parts: Inline[]) {
  return parts.map((p) => (typeof p === "string" ? p : p.b)).join("");
}

function previewOf(body: Block[]): string {
  for (const block of body) {
    if (block.type === "p") return firstText(block.parts);
    if (block.type === "h2" || block.type === "h3") return block.text;
    if (block.type === "list" && block.items.length > 0) return block.items[0];
  }
  return "";
}

function toMemo(row: MemoRow): Memo {
  const createdAt = Date.parse(row.created_at);
  const created = new Date(createdAt);
  const diffDays = Math.round((dayStart(Date.now()) - dayStart(createdAt)) / 86_400_000);
  const date =
    diffDays === 0
      ? "오늘"
      : diffDays === 1
        ? "어제"
        : `${created.getMonth() + 1}월 ${created.getDate()}일`;
  return {
    id: row.id,
    title: row.title,
    preview: previewOf(row.body),
    date,
    dateLong: `${created.getFullYear()}년 ${created.getMonth() + 1}월 ${created.getDate()}일`,
    color: row.color,
    category: row.category,
    pinned: row.pinned,
    body: row.body,
  };
}

export async function saveMemo(input: NewMemo): Promise<Memo> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.from("memos").insert(input).select().single();
  if (error) throw error;
  return toMemo(data as MemoRow);
}

type Loaded<T> = { data: T; ready: boolean; error: string | null };

/** 전체 메모(최신순) */
export function useMemos(): { memos: Memo[]; ready: boolean; error: string | null } {
  const [state, setState] = useState<Loaded<Memo[]>>({ data: [], ready: false, error: null });

  useEffect(() => {
    let cancelled = false;
    getSupabase()
      .then((supabase) =>
        supabase.from("memos").select("*").order("created_at", { ascending: false }),
      )
      .then(({ data, error }) => {
        if (cancelled) return;
        setState(
          error
            ? { data: [], ready: true, error: error.message }
            : { data: (data as MemoRow[]).map(toMemo), ready: true, error: null },
        );
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ data: [], ready: true, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { memos: state.data, ready: state.ready, error: state.error };
}

/** 메모 한 개. 없으면 memo가 null */
export function useMemoById(id: number): { memo: Memo | null; ready: boolean; error: string | null } {
  const [state, setState] = useState<Loaded<Memo | null>>({ data: null, ready: false, error: null });

  useEffect(() => {
    let cancelled = false;
    getSupabase()
      .then((supabase) => supabase.from("memos").select("*").eq("id", id).maybeSingle())
      .then(({ data, error }) => {
        if (cancelled) return;
        setState(
          error
            ? { data: null, ready: true, error: error.message }
            : { data: data ? toMemo(data as MemoRow) : null, ready: true, error: null },
        );
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ data: null, ready: true, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { memo: state.data, ready: state.ready, error: state.error };
}
