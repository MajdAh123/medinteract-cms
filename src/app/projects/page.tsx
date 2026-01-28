// import { api } from "@/app/Constant/api";
// import ClientView from "./ClientView";

// export const dynamic = "force-static";
// export const revalidate = false;

// export async function generateStaticParams() {
//   // ✅ Fallback: allow hardcoding via env when API isn’t reachable at build time
//   const fromEnv =
//     process.env.PROJECT_IDS?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];

//   let ids = fromEnv;

//   try {
//     const res = await fetch(`${api}ana-projects`, { cache: "force-cache" });
//     if (res.ok) {
//       const json = await res.json();
//       // Make sure this matches your actual shape: json.data.projects => array of { id }
//       const projects = json?.data?.projects ?? [];
//       ids = projects.map((p: { id: number | string }) => String(p.id));
//     } else {
//       console.error("generateStaticParams(): fetch failed", res.status);
//     }
//   } catch (e) {
//     console.error("generateStaticParams(): fetch error", e);
//   }

//   // 🔎 Debug in dev: confirm “2” shows up in the console
//   console.log("[generateStaticParams] ids:", ids);

//   // Remove dupes, ensure strings
//   const unique = Array.from(new Set(ids.map(String)));

//   // IMPORTANT: must include "2" or you’ll get the same error
//   return unique.map((id) => ({ id }));
// }

// export default async function Page({
//   params,
// }: {
//   params: Promise<{ id: string }>;
// }) {
//   const { id } = await params;
//   return <ClientView id={id} />;
// }


// "use client";

// import { useSearchParams } from "next/navigation";
// import { use, useEffect, useMemo, useState } from "react";
// import ProjectAnalyticsDashboard, { AnalyticsPayload } from "@/app/components/AnalyticsDataViewer";
// import { api } from "@/app/Constant/api"; // MUST be an absolute base URL for production
// import ProjectClient from "./ProjectClient";

// export default function ProjectsPage({searchParams}: {searchParams: Promise<{id?: string}>}) {
//   // const id = typeof searchParams?.id === "string" ? searchParams.id : "";
//   const sp = use(searchParams);                // ✅ unwrap
//   const id = typeof sp?.id === "string" ? sp.id : "";
//   return <ProjectClient id={id} />;
  
// }
import { Suspense } from "react";
import ProjectsQueryView from "./ProjectsQueryView"; // client component

export const dynamic = "force-static";
export const revalidate = false;

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div style={{ padding: 16 }}>Loading…</div>}>
      <ProjectsQueryView />
    </Suspense>
  );
}



// const sp = useSearchParams();
//   const id = useMemo(() => sp.get("id") ?? "", [sp]);

//   const [data, setData] = useState<AnalyticsPayload | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [err, setErr] = useState<string | null>(null);

//   useEffect(() => {
//     if (!id) return;           // no id → show prompt below
//     const ctrl = new AbortController();

//     (async () => {
//       setLoading(true);
//       setErr(null);
//       try {
//         const res = await fetch(`${api}projects/${id}`, {
//           cache: "no-store",
//           signal: ctrl.signal,
//         });
//         if (!res.ok) throw new Error(`HTTP ${res.status}`);
//         const json = await res.json();
//         setData(json?.data ?? null);
//       } catch (e: any) {
//         if (e?.name !== "AbortError") setErr(e?.message ?? "Failed to load");
//         setData(null);
//       } finally {
//         setLoading(false);
//       }
//     })();

//     return () => ctrl.abort();
//   }, [id]);

//   if (!id) return <div style={{ padding: 16 }}>Pass a project id in the URL, e.g. <code>/projects?id=3</code></div>;
//   if (loading) return <div style={{ padding: 16 }}>Loading…</div>;
//   if (err) return <div style={{ padding: 16, color: "crimson" }}>Error: No project found</div>;
//   if (!data) return <div style={{ padding: 16 }}>No analytics found</div>;

//   return <ProjectAnalyticsDashboard data={data} />;