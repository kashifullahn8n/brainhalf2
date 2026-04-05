import { Metadata } from "next";
import AIDocIntelligenceClient from "./AIDocIntelligenceClient";

export const metadata: Metadata = {
  title: "AI Document Intelligence - Summaries, Q&A & Insights | Brainhalf",
  description:
    "Upload any document and get instant AI-powered summaries, Q&A, key insights, and translations. Free and private.",
  alternates: { canonical: "/ai-doc-intelligence" },
};

export default function AIDocIntelligencePage() {
  return <AIDocIntelligenceClient />;
}
