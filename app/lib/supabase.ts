import type { SupabaseClient } from "@supabase/supabase-js";

let client: Promise<SupabaseClient> | null = null;

/**
 * 브라우저에서 처음 쓸 때 만든다.
 * 라이브러리를 정적으로 import하지 않아서 서버 렌더링(프리렌더) 중에는 불러오지 않는다.
 */
export function getSupabase(): Promise<SupabaseClient> {
  client ??= import("@supabase/supabase-js").then(({ createClient }) => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      throw new Error(
        "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 .env.local 에 설정해 주세요.",
      );
    }
    return createClient(url, key);
  });
  return client;
}
