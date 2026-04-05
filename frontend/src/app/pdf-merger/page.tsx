import type { Metadata } from "next";
import PDFMergerClient from "./PDFMergerClient";

export const metadata: Metadata = {
  title: "Secure PDF Merger - Combine PDFs Free | Brainhalf",
  description:
    "Merge multiple PDF documents into one file instantly. 100% private, browser-based processing. No uploads, no servers, no data stored.",
  alternates: { canonical: "/pdf-merger" },
};

export default function PDFMergerPage() {
  return <PDFMergerClient />;
}
