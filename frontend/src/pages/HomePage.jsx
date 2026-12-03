import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function HomePage() {
  const [backendStatus, setBackendStatus] = useState("checking...");

  useEffect(() => {
    apiRequest("/health/")
      .then((data) => setBackendStatus(data.status || "ok"))
      .catch(() => setBackendStatus("offline (start Django on port 8000)"));
  }, []);

  return (
    <section className="card">
      <h1>SafeSignal</h1>
      <p>Shared project skeleton is ready. Pick your module route to start building.</p>
      <p className="status-pill">
        Backend status: <strong>{backendStatus}</strong>
      </p>
    </section>
  );
}
