"use client";

import { useState } from "react";
import { ArrowUpRightIcon, CheckIcon, CopyIcon, DownloadIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Converted } from "./extract-types";
import { buildClipboardText, markdownFileName } from "./export";

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];
const CUSTOM = "__custom";
const SERVICES = [
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Claude", url: "https://claude.ai/new" },
];

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function ResultCard({
  data,
  preset,
  onPresetChange,
  customPrompt,
  onCustomPromptChange,
}: {
  data: Converted;
  preset: string;
  onPresetChange: (value: string) => void;
  customPrompt: string;
  onCustomPromptChange: (value: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");

  function say(text: string) {
    setStatus(text);
    setTimeout(() => setStatus(""), 5000);
  }

  async function copy() {
    const ok = await writeClipboard(data.markdown);
    setCopied(ok);
    if (ok) {
      setTimeout(() => setCopied(false), 1600);
      say("본문 Markdown을 복사했어요.");
    } else say("복사하지 못했어요. 브라우저의 클립보드 권한을 확인해 주세요.");
  }

  function download() {
    const name = markdownFileName(data.title);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([data.markdown], { type: "text/markdown;charset=utf-8" })
    );
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
    say(`${name} 파일을 내려받았어요.`);
  }

  async function openIn(service: { name: string; url: string }) {
    const prompt = preset === CUSTOM ? customPrompt : preset;
    const ok = await writeClipboard(buildClipboardText(prompt, data.markdown));
    if (!ok) {
      say("복사하지 못했어요. 브라우저의 클립보드 권한을 확인해 주세요.");
      return;
    }
    window.open(service.url, "_blank", "noopener,noreferrer");
    say(
      `${prompt.trim() ? "프롬프트와 본문" : "본문"}을 복사했어요. ${service.name} 새 탭에 붙여넣으세요.`
    );
  }

  return (
    <Card className="gap-0 overflow-visible pb-0">
      <CardHeader className="flex items-start gap-3 border-b pb-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <CardTitle className="text-xl leading-snug text-balance break-keep">
            {data.title}
          </CardTitle>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {data.author && <span>{data.author}</span>}
            <Badge variant="outline">{data.site}</Badge>
          </div>
        </div>
        <div className="flex shrink-0 gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="복사하기"
            title="복사하기"
            onClick={copy}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label=".md 다운로드"
            title=".md 다운로드"
            onClick={download}
          >
            <DownloadIcon />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="py-5">
        <div className="markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {data.markdown}
          </ReactMarkdown>
        </div>
      </CardContent>
      <CardFooter className="sticky bottom-0 z-10 flex-col items-stretch gap-3 rounded-b-xl border-t bg-card py-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-muted-foreground">
            AI에 함께 보낼 프롬프트 (선택)
          </span>
          <ToggleGroup
            variant="outline"
            spacing={2}
            className="flex-wrap"
            value={preset ? [preset] : []}
            onValueChange={(v) => onPresetChange(v[0] ?? "")}
          >
            {PRESETS.map((p) => (
              <ToggleGroupItem key={p} value={p}>
                {p}
              </ToggleGroupItem>
            ))}
            <ToggleGroupItem value={CUSTOM}>직접 입력</ToggleGroupItem>
          </ToggleGroup>
          {preset === CUSTOM && (
            <Input
              autoFocus
              aria-label="직접 입력 프롬프트"
              placeholder="이번에만 쓸 프롬프트를 적어 주세요 (저장되지 않아요)"
              value={customPrompt}
              onChange={(e) => onCustomPromptChange(e.target.value)}
            />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {SERVICES.map((s) => (
            <Button key={s.name} onClick={() => openIn(s)}>
              {s.name}로 열기
              <ArrowUpRightIcon data-icon="inline-end" />
            </Button>
          ))}
        </div>
        <p
          role="status"
          aria-live="polite"
          className="min-h-5 text-sm text-muted-foreground"
        >
          {status}
        </p>
      </CardFooter>
    </Card>
  );
}
