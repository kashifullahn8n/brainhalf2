import { Contact } from "@/views/Contact";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the Brainhalf team. We respond within 24 hours to questions about our AI career tools, document processing, and CV builder.",
  alternates: { canonical: "/contact-us" },
};

export default function ContactPage() {
  return <Contact />;
}
