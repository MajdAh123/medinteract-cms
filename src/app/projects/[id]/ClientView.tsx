"use client";
import { useEffect, useState } from "react";
import ProjectAnalyticsDashboard, { AnalyticsPayload } from "@/app/components/AnalyticsDataViewer";
import { api } from "@/app/Constant/api";

export default function ClientView({ id }: { id: string }) {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${api}projects/${id}`)
      .then((r) => r.json())
      .then((j) => setData(j?.data ?? null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding: 16 }}>Loading…</div>;
  if (!data)  return <div style={{ padding: 16 }}>No analytics found</div>;

  return <ProjectAnalyticsDashboard data={data} />;
}
