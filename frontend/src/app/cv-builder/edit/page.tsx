import { Suspense } from "react";
import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

const CVEditor = dynamic(() => import("@/views/CVBuilder/Editor").then(mod => mod.CVEditor), {
  loading: () => (
    <div className="min-h-screen pt-20 bg-slate-50/50">
      <LoadingSkeleton type="page" />
    </div>
  ),
});

export default function CVBuilderEditPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-20 bg-slate-50/50">
        <LoadingSkeleton type="page" />
      </div>
    }>
      <CVEditor />
    </Suspense>
  );
}
