import { expect, test } from "vitest";

import { ConvertError, convertUrl, extractMarkdown } from "./extract";
import { buildClipboardText, markdownFileName } from "./export";

const html = `<html><head><title>작은 변경 | Blog</title>
<meta name="author" content="김하늘"></head><body><nav>메뉴</nav>
<article><h1>작은 변경</h1><p>${"본문 문장입니다. ".repeat(40)}</p>
<h2>규칙</h2><p>${"규칙 설명 문장입니다. ".repeat(30)}</p><ul><li>하나</li><li>둘</li></ul></article></body></html>`;

test("HTML에서 제목·저자·Markdown 본문을 추출한다", async () => {
  const r = await extractMarkdown(html, new URL("https://blog.example.dev/a"));
  expect(r.title).toContain("작은 변경");
  expect(r.author).toBe("김하늘");
  expect(r.markdown).toContain("## 규칙");
  expect(r.markdown).toContain("본문 문장입니다.");
});

test("본문이 없으면 추출 실패 오류를 던진다", async () => {
  await expect(
    extractMarkdown("<html><body></body></html>", new URL("https://a.dev/"))
  ).rejects.toBeInstanceOf(ConvertError);
});

test("http(s) 이외의 주소는 잘못된 URL이다", async () => {
  for (const bad of ["", "not a url", "ftp://a.dev/x", "javascript:alert(1)"]) {
    await expect(convertUrl(bad)).rejects.toMatchObject({
      title: "올바른 URL이 아니에요",
    });
  }
});

test("클립보드 텍스트는 프롬프트가 있을 때만 앞에 붙는다", () => {
  expect(buildClipboardText("요약해줘", "# 본문")).toBe("요약해줘\n\n# 본문");
  expect(buildClipboardText("  ", "# 본문")).toBe("# 본문");
});

test("파일 이름은 제목에서 만들고 금지 문자를 뺀다", () => {
  expect(markdownFileName('a/b: "c"  d')).toBe("a-b-c-d.md");
  expect(markdownFileName("???")).toBe("feedme.md");
});
