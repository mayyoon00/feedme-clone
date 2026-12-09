import { JSDOM } from "jsdom";
import { Defuddle } from "defuddle/node";

import type { Converted } from "./extract-types";

export class ConvertError extends Error {
  constructor(
    public title: string,
    message: string
  ) {
    super(message);
  }
}

export function parseHttpUrl(input: string): URL | null {
  try {
    const url = new URL(input.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** HTML 문자열에서 본문을 Markdown으로 추출한다. */
export async function extractMarkdown(
  html: string,
  url: URL
): Promise<Converted> {
  const dom = new JSDOM(html, { url: url.href });
  const result = await Defuddle(dom.window.document, url.href, {
    markdown: true,
  });
  const markdown = (result.content ?? "").trim();
  if (!markdown) {
    throw new ConvertError(
      "본문을 추출하지 못했어요",
      "로그인이 필요하거나 자바스크립트로만 그려지는 페이지일 수 있어요."
    );
  }
  return {
    title: result.title?.trim() || url.hostname,
    author: result.author?.trim() ?? "",
    site: url.hostname,
    markdown,
  };
}

export async function convertUrl(input: string): Promise<Converted> {
  const url = parseHttpUrl(input);
  if (!url) {
    throw new ConvertError(
      "올바른 URL이 아니에요",
      "http:// 또는 https:// 로 시작하는 주소를 입력해 주세요."
    );
  }
  let html: string;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; FeedMe/1.0)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(String(res.status));
    html = await res.text();
  } catch {
    throw new ConvertError(
      "페이지를 가져오지 못했어요",
      "서버가 응답하지 않거나 접근이 막혀 있을 수 있어요. 주소를 확인하고 다시 시도해 주세요."
    );
  }
  return extractMarkdown(html, url);
}
