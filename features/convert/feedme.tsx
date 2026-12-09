"use client";

import { useState } from "react";
import { CircleAlertIcon, Loader2Icon, XIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Converted } from "./extract-types";
import { ResultCard } from "./result-card";
import { ThemeToggle } from "./theme-toggle";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; data: Converted }
  | { kind: "error"; title: string; message: string };

export function FeedMe() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [preset, setPreset] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  const loading = state.kind === "loading";

  async function convert(e?: React.FormEvent) {
    e?.preventDefault();
    if (loading) return;
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      setState(
        res.ok
          ? { kind: "result", data: json }
          : { kind: "error", title: json.title, message: json.message }
      );
    } catch {
      setState({
        kind: "error",
        title: "변환에 실패했어요",
        message: "네트워크 연결을 확인하고 다시 시도해 주세요.",
      });
    }
  }

  function clear() {
    setUrl("");
    setState({ kind: "idle" });
    setPreset("");
    setCustomPrompt("");
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between">
        <h1 className="font-heading text-lg font-semibold tracking-tight">
          FeedMe
          <span className="ml-2 hidden text-sm font-normal text-muted-foreground sm:inline">
            URL → Markdown
          </span>
        </h1>
        <ThemeToggle />
      </header>

      <form onSubmit={convert} className="flex flex-col gap-2">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="변환할 글의 URL을 붙여넣으세요"
              inputMode="url"
              autoComplete="off"
              aria-label="URL"
              aria-invalid={state.kind === "error"}
              className="h-10 pr-10"
            />
            {url && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="지우기"
                onClick={clear}
                className="absolute top-1 right-1"
              >
                <XIcon />
              </Button>
            )}
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={loading || !url.trim()}
            className="sm:min-w-24"
          >
            {loading ? (
              <>
                <Loader2Icon className="animate-spin" data-icon="inline-start" />
                변환 중…
              </>
            ) : (
              "변환"
            )}
          </Button>
        </div>
        {state.kind === "idle" && (
          <p className="text-sm text-muted-foreground">
            예: https://ko.wikipedia.org/wiki/Markdown. 본문만 Markdown으로 뽑아
            드려요.
          </p>
        )}
      </form>

      {state.kind === "error" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>{state.title}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {loading && (
        <Card aria-busy="true">
          <CardHeader className="gap-3 border-b">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {["w-full", "w-11/12", "w-4/5", "w-10/12", "w-3/5"].map((w) => (
              <Skeleton key={w} className={`h-4 ${w}`} />
            ))}
          </CardContent>
        </Card>
      )}

      {state.kind === "result" && (
        <ResultCard
          data={state.data}
          preset={preset}
          onPresetChange={setPreset}
          customPrompt={customPrompt}
          onCustomPromptChange={setCustomPrompt}
        />
      )}
    </div>
  );
}
