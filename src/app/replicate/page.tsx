// app/replicate/page.tsx
"use client";

import { useState } from "react";

type ReplicateResp = {
  output?: string[] | string | null;
  urls?: { get?: string };
  status?: string;
  [k: string]: any;
};

const PROXY = "https://www.medcon.ae/cms-medinteract/replicate-proxy.php";

export default function ReplicateOnePage() {
  const [imageUrl, setImageUrl] = useState(
    "https://replicate.delivery/pbxt/N55l5TWGh8mSlNzW8usReoaNhGbFwvLeZR3TX1NL4pd2Wtfv/replicate-prediction-f2d25rg6gnrma0cq257vdw2n4c.png"
  );
  const [prompt, setPrompt] = useState("Make this a 90s cartoon");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [json, setJson] = useState<ReplicateResp | null>(null);
  const [outputs, setOutputs] = useState<string[]>([]);

  const collectUrls = (out: any) => {
    if (!out) return [];
    if (Array.isArray(out)) return out.filter((u) => typeof u === "string");
    if (typeof out === "string") return [out];
    return [];
  };

  const run = async () => {
    setLoading(true);
    setError(null);
    setJson(null);
    setOutputs([]);
  
    if (!imageUrl.trim()) {
      setError("Enter an image URL.");
      setLoading(false);
      return;
    }
  
    try {
      // 1) start prediction via your proxy
      const startRes = await fetch("https://www.medcon.ae/cms-medinteract/replicate-proxy.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: {
            prompt,
            input_image: imageUrl,
            aspect_ratio: "match_input_image",
            output_format: "jpg",
            safety_tolerance: 2,
            prompt_upsampling: false,
          },
        }),
      });
  
      const started = (await startRes.json()) as ReplicateResp;
      setJson(started);
  
      if (!startRes.ok) {
        setError((started as any)?.error || `Request failed (${startRes.status})`);
        setLoading(false);
        return;
      }
  
      const collectUrls = (out: any) => {
        if (!out) return [];
        if (Array.isArray(out)) return out.filter((u) => typeof u === "string");
        if (typeof out === "string") return [out];
        return [];
      };
  
      // ⚠️ Show any URLs we already have, even if status === "processing"
      let urls = collectUrls(started.output);
      if (urls.length) setOutputs(urls);
  
      // If already finished, stop here
      if (started.status === "succeeded") {
        setLoading(false);
        return;
      }
  
      // 2) Poll urls.get until done (show JSON as it updates)
      const getUrl = started?.urls?.get;
      if (!getUrl) {
        // No polling link; we already showed any available output above
        if (!urls.length) setError("Missing urls.get to poll.");
        setLoading(false);
        return;
      }
  
      let finalResp: ReplicateResp = started;
      for (let i = 0; i < 60; i++) { // ~72s max
        await new Promise((r) => setTimeout(r, 1200));
        const r = await fetch(getUrl, { headers: { "Content-Type": "application/json" } });
        finalResp = (await r.json()) as ReplicateResp;
        setJson(finalResp);
  
        // Keep updating the image if Replicate changes the output URL
        urls = collectUrls(finalResp.output);
        if (urls.length) setOutputs(urls);
  
        if (finalResp.status === "succeeded") break;
        if (["failed", "canceled", "errored"].includes(finalResp.status || "")) break;
      }
  
      if (finalResp.status !== "succeeded") {
        setError(`Prediction ${finalResp.status || "not completed"}`);
      }
    } catch (e: any) {
      setError(e?.message || "Network error");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "40px auto",
        padding: "0 20px",
        fontFamily: "ui-sans-serif, system-ui",
      }}
    >
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>
        Photo ➜ 90s Cartoon (Replicate via Proxy)
      </h1>
      <p style={{ marginTop: 0, color: "#666" }}>
        Paste an image URL and a prompt. This page calls your proxy at{" "}
        <code>/cms-medinteract/replicate-proxy.php</code>, then polls until done and shows the image + full JSON.
      </p>

      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        <label style={{ display: "grid", gap: 6 }}>
          <span>Image URL</span>
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span>Prompt</span>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            style={inputStyle}
          />
        </label>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button onClick={run} disabled={loading} style={btnStyle}>
            {loading ? "Processing..." : "Generate"}
          </button>
          {error && (
            <span style={{ color: "#c00", fontSize: 14 }}>
              {error}
            </span>
          )}
        </div>

        {/* Preview input and outputs */}
        <section style={{ display: "grid", gap: 12, marginTop: 12 }}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <figure style={figStyle}>
              <figcaption style={capStyle}>Input</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="input" style={imgStyle} />
            </figure>

            {outputs.length > 0 && (
              <figure style={figStyle}>
                <figcaption style={capStyle}>Output</figcaption>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={outputs[0]} alt="output" style={imgStyle} />
                {outputs.length > 1 && (
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    {outputs.slice(1).map((u, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={u + i} src={u} alt={`out-${i + 2}`} style={{ width: 140, borderRadius: 10 }} />
                    ))}
                  </div>
                )}
                <div style={{ marginTop: 8 }}>
                  {outputs.map((u) => (
                    <a key={u} href={u} download target="_blank" rel="noreferrer" style={{ marginRight: 12 }}>
                      Download
                    </a>
                  ))}
                </div>
              </figure>
            )}
          </div>

          {/* Raw JSON */}
          <details open style={{ background: "#0b1020", color: "#d6e2ff", borderRadius: 12, padding: 12 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>
              Full JSON response
            </summary>
            <pre style={{ whiteSpace: "pre-wrap", overflowX: "auto", margin: 0 }}>
              {json ? JSON.stringify(json, null, 2) : "{}"}
            </pre>
          </details>
        </section>
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #ddd",
  borderRadius: 10,
  fontSize: 14,
};

const btnStyle: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 10,
  border: "1px solid #333",
  background: "#111",
  color: "#fff",
  cursor: "pointer",
};

const figStyle: React.CSSProperties = {
  border: "1px solid #eee",
  borderRadius: 12,
  padding: 12,
  maxWidth: 420,
};

const capStyle: React.CSSProperties = {
  fontSize: 12,
  color: "#666",
  marginBottom: 8,
};

const imgStyle: React.CSSProperties = {
  width: 396,
  maxWidth: "100%",
  borderRadius: 10,
};
