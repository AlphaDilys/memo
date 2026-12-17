# 메모

Next.js + Supabase로 만든 간단한 메모 앱입니다. 휴대폰 홈 화면에 추가하면 앱처럼 열립니다(PWA).

## 시작하기

1. 의존성을 설치합니다.

   ```bash
   npm install
   ```

2. 프로젝트 루트에 `.env.local` 파일을 만들고 Supabase 프로젝트의 값을 넣습니다.
   (Supabase 대시보드 → Project Settings → API Keys)

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   ```

3. 개발 서버를 실행합니다.

   ```bash
   npm run dev
   ```

   [http://localhost:3000](http://localhost:3000)에서 확인할 수 있습니다.

## 데이터베이스

메모는 Supabase의 `public.memos` 테이블에 저장됩니다.

| 컬럼 | 설명 |
|---|---|
| `id` | 자동 증가 기본키 |
| `title` | 제목 |
| `category` | `업무` / `개인` / `아이디어` |
| `color` | `blue` / `green` / `orange` / `pink` |
| `pinned` | 상단 고정 여부 |
| `body` | 본문 블록(jsonb) |
| `created_at` | 작성 시각 |

RLS를 켠 상태이고, `anon` 역할에는 조회와 추가만 허용되어 있습니다.

## 배포

Vercel 등에 배포할 때는 위 두 환경변수를 배포 환경에도 똑같이 설정해야 합니다.
`.env.local`은 저장소에 올라가지 않습니다.

```bash
npm run build
```
