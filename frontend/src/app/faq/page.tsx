import FAQPage from "@/views/FAQPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about Brainhalf's AI CV builder, PDF tools, data extraction, document conversion, and privacy policies.",
  alternates: { canonical: "/faq" },
};

export default function FAQPageRoute() {
  return <FAQPage />;
}
