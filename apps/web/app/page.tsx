export const dynamic = "force-dynamic";

async function isApiOnline(): Promise<boolean> {
  try {
    const baseUrl = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
    const response = await fetch(new URL("/health", baseUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return false;
    const health = await response.json();
    return health.status === "ok";
  } catch {
    return false;
  }
}

export default async function Home() {
  const online = await isApiOnline();

  return (
    <main>
      <p className="eyebrow">WEB APPLICATION</p>
      <h1>C 端应用</h1>
      <p>Next.js App Router 已就位，业务页面从这里开始。</p>
      <div className="status" role="status">
        <span>FastAPI</span>
        <strong data-status={online ? "online" : "offline"}>
          {online ? "连接正常" : "无法连接 API"}
        </strong>
      </div>
    </main>
  );
}
