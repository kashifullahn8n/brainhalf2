import type { Metadata } from "next";
import ExtractorClient from "./ExtractorClient";

export const metadata: Metadata = {
  title: "AI Document Data Extractor & OCR | Brainhalf",
  description:
    "Extract structured data from PDFs, invoices, and receipts instantly with AI-powered OCR. The most accurate free tool for document automation.",
  alternates: { canonical: "/extractor" },
};

export default function ExtractorPage() {
  return <ExtractorClient />;
}
