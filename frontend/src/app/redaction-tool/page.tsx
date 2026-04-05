import { Metadata } from "next";
import RedactionToolClient from "./RedactionToolClient";

export const metadata: Metadata = {
  title: "PII Redaction Tool - Permanently Remove Sensitive Data | Brainhalf",
  description:
    "Permanently erase sensitive personal data from PDFs. Pixel-level removal that cannot be reversed. 100% private.",
  alternates: { canonical: "/redaction-tool" },
};

export default function RedactionToolPage() {
  return <RedactionToolClient />;
}
