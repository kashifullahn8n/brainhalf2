"use client";
import dynamic from "next/dynamic";

const RedactionTool = dynamic(() => import("@/views/RedactionTool"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Loading Redactor...</p>
      </div>
    </div>
  ),
});

export default function RedactionClient() {
  return <RedactionTool />;
}
