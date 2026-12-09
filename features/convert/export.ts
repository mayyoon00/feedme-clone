/** AI 서비스로 열 때 클립보드에 넣을 텍스트. 프롬프트가 없으면 본문만 담는다. */
export function buildClipboardText(prompt: string, markdown: string): string {
  const p = prompt.trim();
  return p ? `${p}\n\n${markdown}` : markdown;
}

/** 페이지 제목에서 `.md` 파일 이름을 만든다. */
export function markdownFileName(title: string): string {
  const base = title
    .trim()
    .replace(/[\/:*?"<>|\s]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "feedme"}.md`;
}
