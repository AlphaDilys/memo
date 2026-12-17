import { Suspense } from "react";
import { SavedMemoDetail } from "../../components/SavedMemoDetail";

async function MemoView({ params }: Pick<PageProps<"/memos/[id]">, "params">) {
  const { id } = await params;
  return <SavedMemoDetail id={Number(id)} />;
}

export default function MemoPage({ params }: PageProps<"/memos/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-surface-page" />}>
      <MemoView params={params} />
    </Suspense>
  );
}
