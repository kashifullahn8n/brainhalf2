import type { Metadata } from "next";
import AIDocClient from "./AIDocClient";

export const metadata: Metadata = {
  title: "AI Document Intelligence - Summarize & Analyze | Brainhalf",
  description:
    "Upload any document and get instant AI-powered summaries, Q&A, deep insights, and translations. Supports PDF, images, DOCX, and text files.",
  alternates: { canonical: "/ai-doc-intelligence" },
};

export default function AIDocIntelligencePage() {
  return <AIDocClient />;
}
