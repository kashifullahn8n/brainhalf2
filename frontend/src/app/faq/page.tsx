import type { Metadata } from "next";
import FAQPage from "@/views/FAQPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Brainhalf",
  description: "Find answers to common questions about Brainhalf's AI-powered career and document tools.",
  alternates: { canonical: "/faq" },
};

export default function FAQPageRoute() {
  return <FAQPage />;
}
