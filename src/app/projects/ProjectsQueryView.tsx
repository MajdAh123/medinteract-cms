"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ProjectAnalyticsDashboard, { AnalyticsPayload } from "@/app/components/AnalyticsDataViewer";
import { api } from "@/app/Constant/api";

export default function ProjectsQueryView() {
  const sp = useSearchParams();
  const id = useMemo(() => sp.get("id") ?? "", [sp]);

  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const ctrl = new AbortController();
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(`${api}projects/${id}`, { cache: "no-store", signal: ctrl.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setData(json?.data ?? null);
      } catch (e: any) {
        if (e?.name !== "AbortError") setErr(e?.message ?? "Failed to load");
        setData(null);
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, [id]);

  if (!id) return <div style={{ padding: 16 }}>Pass a project id, e.g. <code>/projects?id=3</code></div>;
  if (loading) return <div style={{ padding: 16 }}>Loading…</div>;
  if (err) return <div style={{ padding: 16, color: "crimson" }}>Error: project not found</div>;
  if (!data) return <div style={{ padding: 16 }}>No analytics found</div>;

  return <ProjectAnalyticsDashboard data={data} />;
}
