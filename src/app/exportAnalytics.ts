// lib/exportAnalytics.ts
import { api } from "./Constant/api";

function filenameFromDisposition(disposition?: string, fallback = "analytics.xlsx") {
  if (!disposition) return fallback;
  const match = /filename\*?=(?:UTF-8''|")?([^\";]+)/i.exec(disposition);
  return match ? decodeURIComponent(match[1].replace(/\"/g, "")) : fallback;
}

/**
 * Download Excel file for a project via GET /export/{project}
 * Defaults to navigation-based download (no CORS required).
 * Use { mode: 'fetch' } to stream the file (CORS required).
 */
export async function exportProjectFile(
  projectId: number | string,
  suggestedName?: string,
  options?: { mode?: "navigate" | "fetch" }
) {
  const mode = options?.mode ?? "navigate";
  const url = `${api}export/${projectId}`;

  if (typeof window === "undefined") return; // client-only

  if (mode === "navigate") {
    // Simple, CORS-proof download
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    if (suggestedName) a.download = suggestedName; // browsers may ignore for cross-origin
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }

  // Stream with fetch (requires proper CORS on server)
  const res = await fetch(url, {
    method: "GET",
    // Avoid credentials unless you need cookies/Authorization.
    // If you DO need them, ensure server: supports_credentials=true + specific allowed_origin.
    // credentials: "include",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Export failed (${res.status}): ${text || res.statusText}`);
  }

  const blob = await res.blob();
  const cd = res.headers.get("content-disposition") || undefined;
  const filename =
    suggestedName || filenameFromDisposition(cd, `project-${projectId}-analytics.xlsx`);

  const blobUrl = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(blobUrl);
}

/** Request a share link via POST /export-link/{project} and return it */
export async function exportProjectLink(projectId: number | string): Promise<string> {
  const res = await fetch(`${api}export-link/${projectId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
    // credentials: "include", // only if you need cookies; then fix server CORS accordingly
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Export link failed (${res.status}): ${text || res.statusText}`);
  }

  const json = await res.json();
  const url: string | undefined = json?.data?.url || json?.url;
  if (!url) throw new Error("Export link missing from response");
  return url;
}
