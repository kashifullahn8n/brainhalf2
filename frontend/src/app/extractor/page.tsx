import { Metadata } from "next";
import ExtractorClient from "./ExtractorClient";

export const metadata: Metadata = {
  title: "AI Data Extractor - Extract Text from PDF & Images | Brainhalf",
  description:
    "Extract structured data from any PDF or image with 98%+ accuracy using AI-powered OCR. Free, fast, and private.",
  alternates: { canonical: "/extractor" },
};

export default function ExtractorPage() {
  return <ExtractorClient />;
}
