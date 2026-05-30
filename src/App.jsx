import { useCallback, useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "";

export default function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobMessage, setJobMessage] = useState(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/health_check`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setHealth(await res.json());
    } catch (e) {
      setError(e.message);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const enqueueJob = async () => {
    setJobMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/demo_jobs`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
      setJobMessage(data.message);
    } catch (e) {
      setJobMessage(`Error: ${e.message}`);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  return (
    <main className="page">
      <header>
        <p className="eyebrow">Kubernetes demo</p>
        <h1>Rails API + React + Sidekiq</h1>
        <p className="subtitle">
          Một image Rails: API (Puma) và worker (Sidekiq) là hai Deployment trên K8s.
        </p>
      </header>

      <section className="card">
        <h2>Health check</h2>
        {loading && <p>Đang tải...</p>}
        {error && <p className="error">Lỗi: {error}</p>}
        {health && (
          <pre>{JSON.stringify(health, null, 2)}</pre>
        )}
        <button type="button" onClick={fetchHealth}>
          Refresh
        </button>
      </section>

      <section className="card">
        <h2>Background job (Sidekiq)</h2>
        <p>Gửi job vào Redis, worker xử lý — xem log: <code>kubectl logs -l app=sidekiq-worker -f</code></p>
        <button type="button" onClick={enqueueJob}>
          Enqueue demo job
        </button>
        {jobMessage && <p className="success">{jobMessage}</p>}
      </section>
    </main>
  );
}
