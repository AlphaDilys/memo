"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Block, Category, Inline, MemoColor } from "../lib/memos";
import { clearDraft, loadDraft, saveDraft, saveMemo, type Draft } from "../lib/store";
import { Chip } from "./Chip";
import { Icon } from "./Icon";
import { useRouter } from "next/navigation";

const CATEGORIES: Category[] = ["업무", "개인", "아이디어"];
const COLORS: { key: MemoColor; dot: string; label: string }[] = [
  { key: "blue", dot: "bg-label-blue", label: "파랑" },
  { key: "green", dot: "bg-label-green", label: "초록" },
  { key: "orange", dot: "bg-label-orange", label: "주황" },
  { key: "pink", dot: "bg-label-pink", label: "분홍" },
];

type Format = "bold" | "h2" | "h3" | "list";
type Active = Record<Format, boolean>;
const NONE: Active = { bold: false, h2: false, h3: false, list: false };

const FORMAT_BUTTONS: { key: Format; label: string }[] = [
  { key: "bold", label: "B" },
  { key: "h2", label: "제목" },
  { key: "h3", label: "소제목" },
  { key: "list", label: "목록" },
];

/** 편집 영역의 HTML을 저장용 블록으로 바꾼다 */
function parseBody(root: HTMLElement): Block[] {
  const blocks: Block[] = [];
  let inline: Inline[] = [];

  const pushInline = (part: Inline) => {
    const last = inline[inline.length - 1];
    if (typeof part === "string" && typeof last === "string") {
      inline[inline.length - 1] = last + part;
    } else if (typeof part !== "string" && last && typeof last !== "string") {
      inline[inline.length - 1] = { b: last.b + part.b };
    } else {
      inline.push(part);
    }
  };

  const collect = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) pushInline(node.textContent);
      return;
    }
    const el = node as HTMLElement;
    const tag = el.tagName;
    if (tag === "B" || tag === "STRONG") {
      if (el.textContent) pushInline({ b: el.textContent });
    } else if (tag !== "BR") {
      el.childNodes.forEach(collect);
    }
  };

  const flush = () => {
    const hasText = inline.some((p) => (typeof p === "string" ? p.trim() : p.b.trim()));
    if (hasText) blocks.push({ type: "p", parts: inline });
    inline = [];
  };

  const BLOCK_TAGS = ["UL", "H2", "H3", "P", "DIV"];
  const walk = (node: Node) => {
    const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : null;
    const tag = el?.tagName ?? "";
    if (tag === "H2" || tag === "H3") {
      flush();
      const text = node.textContent?.trim() ?? "";
      if (text) blocks.push({ type: tag === "H2" ? "h2" : "h3", text });
    } else if (tag === "UL") {
      flush();
      const items = Array.from((el as HTMLElement).querySelectorAll("li"))
        .map((li) => li.textContent?.trim() ?? "")
        .filter(Boolean);
      if (items.length > 0) blocks.push({ type: "list", items });
    } else if (tag === "P" || tag === "DIV") {
      flush();
      const hasBlockChild = Array.from((el as HTMLElement).children).some((c) =>
        BLOCK_TAGS.includes(c.tagName),
      );
      if (hasBlockChild) {
        (el as HTMLElement).childNodes.forEach(walk);
      } else {
        collect(node);
      }
      flush();
    } else {
      collect(node);
    }
  };

  root.childNodes.forEach(walk);
  flush();

  return blocks;
}

function closestIn(node: Node | null, root: HTMLElement, tags: string[]) {
  let n: Node | null = node;
  while (n && n !== root) {
    if (n.nodeType === Node.ELEMENT_NODE && tags.includes((n as HTMLElement).tagName)) {
      return (n as HTMLElement).tagName;
    }
    n = n.parentNode;
  }
  return null;
}

const noopSubscribe = () => () => {};

/** 브라우저에 저장된 임시 글을 읽은 뒤에 작성 화면을 그린다 */
export function WriteScreen() {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!mounted) return <div className="min-h-dvh bg-surface-page" />;
  return <WriteForm draft={loadDraft()} />;
}

function WriteForm({ draft }: { draft: Draft | null }) {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(draft?.title ?? "");
  const [category, setCategory] = useState<Category>(draft?.category ?? "개인");
  const [color, setColor] = useState<MemoColor>(draft?.color ?? "blue");
  const [active, setActive] = useState<Active>(NONE);
  const [autosaved, setAutosaved] = useState(draft !== null);

  // 쓰던 본문이 있으면 이어서 보여 준다
  useEffect(() => {
    if (draft && editorRef.current) editorRef.current.innerHTML = draft.html;
  }, [draft]);

  const persistDraft = useCallback(
    (next: { title: string; category: Category; color: MemoColor }) => {
      const html = editorRef.current?.innerHTML ?? "";
      if (!next.title && !editorRef.current?.textContent) return;
      saveDraft({ ...next, html });
      setAutosaved(true);
    },
    [],
  );

  // 입력이 멈추면 잠시 뒤 임시 저장한다
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scheduleDraft = (next: { title: string; category: Category; color: MemoColor }) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => persistDraft(next), 600);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const updateActive = useCallback(() => {
    const root = editorRef.current;
    const sel = window.getSelection();
    if (!root || !sel || !sel.anchorNode || !root.contains(sel.anchorNode)) {
      setActive(NONE);
      return;
    }
    const block = closestIn(sel.anchorNode, root, ["H2", "H3", "UL"]);
    setActive({
      bold: document.queryCommandState("bold"),
      h2: block === "H2",
      h3: block === "H3",
      list: block === "UL",
    });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", updateActive);
    return () => document.removeEventListener("selectionchange", updateActive);
  }, [updateActive]);

  const applyFormat = (format: Format) => {
    const root = editorRef.current;
    if (!root) return;
    root.focus();
    document.execCommand("defaultParagraphSeparator", false, "p");
    if (format === "bold") {
      document.execCommand("bold");
    } else if (format === "list") {
      document.execCommand("insertUnorderedList");
    } else {
      const sel = window.getSelection();
      const current = sel?.anchorNode ? closestIn(sel.anchorNode, root, ["H2", "H3"]) : null;
      const tag = format.toUpperCase();
      document.execCommand("formatBlock", false, current === tag ? "p" : tag);
    }
    updateActive();
    scheduleDraft({ title, category, color });
  };

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const canSave = title.trim().length > 0 && !saving;

  const save = async () => {
    if (!canSave || !editorRef.current) return;
    clearTimeout(timer.current);
    setSaving(true);
    setSaveError(false);
    try {
      await saveMemo({
        title: title.trim(),
        category,
        color,
        body: parseBody(editorRef.current),
      });
    } catch {
      setSaving(false);
      setSaveError(true);
      return;
    }
    clearDraft();
    router.push("/");
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-space-16 bg-surface-page px-space-16 pb-0 pt-space-48">
      <nav className="flex items-center justify-between">
        <Link
          href="/"
          aria-label="뒤로가기"
          className="flex size-10 items-center justify-center rounded-sm text-text-primary"
        >
          <Icon name="chevron-left" />
        </Link>
        <span className="text-caption-sm text-text-muted" aria-live="polite">
          {autosaved ? "자동 저장됨" : ""}
        </span>
      </nav>

      <main className="flex flex-1 flex-col gap-space-12">
        <label className="flex flex-col gap-space-4 rounded-lg border-2 border-transparent bg-surface-card px-[18px] py-[14px] focus-within:border-primary">
          <span className="text-caption-sm text-text-muted">제목</span>
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              scheduleDraft({ title: e.target.value, category, color });
            }}
            placeholder="제목을 입력하세요"
            className="bg-transparent text-title-md text-text-primary outline-none placeholder:text-text-muted"
          />
        </label>

        <div className="flex flex-col gap-space-12 px-space-8 py-space-4">
          <div className="flex items-center gap-space-8">
            <span className="text-caption-sm text-text-muted">분류</span>
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                label={c}
                selected={category === c}
                onClick={() => {
                  setCategory(c);
                  scheduleDraft({ title, category: c, color });
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-space-8">
            <span className="text-caption-sm text-text-muted">색</span>
            {COLORS.map((c) => (
              <button
                key={c.key}
                type="button"
                aria-label={c.label}
                aria-pressed={color === c.key}
                onClick={() => {
                  setColor(c.key);
                  scheduleDraft({ title, category, color: c.key });
                }}
                className={`flex size-8 items-center justify-center rounded-full border-2 ${
                  color === c.key ? "border-primary" : "border-transparent"
                }`}
              >
                <span className={`size-[22px] rounded-full ${c.dot}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col overflow-clip rounded-lg border-2 border-transparent bg-surface-card focus-within:border-primary">
          <div className="flex h-[52px] items-center gap-space-4 px-space-12">
            {FORMAT_BUTTONS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={active[f.key]}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyFormat(f.key)}
                className={`flex h-9 items-center justify-center rounded-sm px-space-12 text-label-md ${
                  active[f.key]
                    ? "bg-label-blue-soft text-primary"
                    : "text-text-secondary"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <hr className="h-px border-0 bg-border-default" />
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline
            aria-label="본문"
            data-placeholder="내용을 입력하세요"
            onInput={() => scheduleDraft({ title, category, color })}
            className="min-h-[200px] px-space-20 py-space-16 text-body-md text-text-secondary outline-none empty:before:text-text-muted empty:before:content-[attr(data-placeholder)] [&_b]:font-bold [&_b]:text-text-primary [&_h2]:mb-space-8 [&_h2]:text-title-lg [&_h2]:text-text-primary [&_h3]:my-space-8 [&_h3]:text-title-md [&_h3]:text-text-primary [&_ul]:list-disc [&_ul]:pl-space-20"
          />
        </div>
      </main>

      <div className="sticky bottom-0 bg-surface-page pb-space-34 pt-space-16">
        <button
          type="button"
          onClick={save}
          disabled={!canSave}
          className="flex h-14 w-full items-center justify-center rounded-md bg-primary px-space-24 text-button-md text-text-on-primary disabled:opacity-40"
        >
          {saving ? "저장 중..." : "저장하기"}
        </button>
        {saveError && (
          <p className="pt-space-8 text-center text-caption-sm text-text-muted" role="alert">
            저장하지 못했어요. 다시 시도해 주세요.
          </p>
        )}
      </div>
    </div>
  );
}
