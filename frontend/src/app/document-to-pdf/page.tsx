import { Metadata } from "next";
import DocToPDFClient from "./DocToPDFClient";

export const metadata: Metadata = {
  title: "Convert Word & PowerPoint to PDF Online Free | Brainhalf",
  description:
    "Convert DOCX, DOC, PPTX, PPT to PDF in seconds without losing formatting. 100% private, files never stored.",
  alternates: { canonical: "/document-to-pdf" },
};

export default function DocToPDFPage() {
  return <DocToPDFClient />;
}
