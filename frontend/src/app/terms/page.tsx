import { TermsOfService } from "@/views/LegalPages";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Brainhalf Terms of Service: Read our terms for using AI career tools, document processing, and CV builder services.",
  alternates: { canonical: "/terms" },
};

export default function TermsOfServicePage() {
  return <TermsOfService />;
}
