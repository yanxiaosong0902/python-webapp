import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import "./styles.css";

type ApiStatus = "checking" | "online" | "offline";

const statusText: Record<ApiStatus, string> = {
  checking: "检查中…",
  online: "连接正常",
  offline: "无法连接 API",
};

function App() {
  const [status, setStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setStatus("offline");
      controller.abort();
    }, 3000);

    async function checkHealth() {
      try {
        const response = await fetch("/api/health", { signal: controller.signal });
        if (!response.ok) throw new Error("Health check failed");
        const health = await response.json();
        if (!controller.signal.aborted) {
          setStatus(health.status === "ok" ? "online" : "offline");
        }
      } catch {
        if (!controller.signal.aborted) setStatus("offline");
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void checkHealth();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return (
    <main>
      <p className="eyebrow">ADMIN WORKSPACE</p>
      <h1>管理后台</h1>
      <p>独立的 React SPA。后台业务功能尚未接入。</p>
      <div className="status" role="status">
        <span>FastAPI</span>
        <strong data-status={status}>{statusText[status]}</strong>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
