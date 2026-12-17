export type MemoColor = "blue" | "green" | "orange" | "pink";
export type Category = "업무" | "개인" | "아이디어";

/** 본문 한 덩어리의 글 조각. 문자열은 보통 글, { b }는 굵은 글 */
export type Inline = string | { b: string };

export type Block =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; tone?: "primary" | "secondary"; parts: Inline[] }
  | { type: "list"; items: string[] };

export type Memo = {
  id: number;
  title: string;
  preview: string;
  /** 목록에 보이는 짧은 날짜 */
  date: string;
  /** 상세 화면에 보이는 날짜 */
  dateLong: string;
  color: MemoColor;
  category: Category;
  pinned?: boolean;
  body: Block[];
};
