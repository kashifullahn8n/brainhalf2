import { Metadata } from "next";
import PDFMergerClient from "./PDFMergerClient";

export const metadata: Metadata = {
  title: "Merge PDF Files Online Free - Combine PDFs Instantly | Brainhalf",
  description:
    "Merge unlimited PDFs in 2 seconds. 100% private, files never stored. Drag, drop, and download your combined PDF.",
  alternates: { canonical: "/pdf-merger" },
};

export default function PDFMergerPage() {
  return <PDFMergerClient />;
}
