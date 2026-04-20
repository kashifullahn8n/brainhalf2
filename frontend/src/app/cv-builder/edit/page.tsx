"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const CVEditor = dynamic(
  () => import("@/views/CVBuilder/Editor").then((mod) => mod.CVEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen pt-20 bg-slate-50/50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
          <p className="text-slate-500 font-medium animate-pulse">Loading CV Editor...</p>
        </div>
      </div>
    ),
  }
);

export default function CVBuilderEditPage() {
  return <CVEditor />;
}
