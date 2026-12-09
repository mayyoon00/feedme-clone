import { ConvertError, convertUrl } from "@/features/convert/extract";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url : "";
  try {
    return Response.json(await convertUrl(url));
  } catch (e) {
    if (e instanceof ConvertError) {
      return Response.json(
        { title: e.title, message: e.message },
        { status: 422 }
      );
    }
    return Response.json(
      { title: "변환에 실패했어요", message: "잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
