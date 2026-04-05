import type { Metadata } from "next";
import DocToPDFClient from "./DocToPDFClient";

export const metadata: Metadata = {
  title: "Convert Word & PowerPoint to PDF Instantly | Brainhalf",
  description:
    "Fast, secure, and free online converter. Turn DOCX, DOC, PPT, and PPTX files into high-quality PDFs with perfect formatting preservation.",
  alternates: { canonical: "/document-to-pdf" },
};

export default function DocToPDFPage() {
  return <DocToPDFClient />;
}
