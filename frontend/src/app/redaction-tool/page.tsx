import type { Metadata } from "next";
import RedactionClient from "./RedactionClient";

export const metadata: Metadata = {
  title: "AI PDF Redaction - Remove Sensitive Data | Brainhalf",
  description:
    "Permanently remove emails, phone numbers, SSNs, and credit card numbers from PDFs with AI-powered pixel-level redaction. Free and secure.",
  alternates: { canonical: "/redaction-tool" },
};

export default function RedactionToolPage() {
  return <RedactionClient />;
}
