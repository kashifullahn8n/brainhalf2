import type { Metadata } from "next";
import { Contact } from "@/views/Contact";

export const metadata: Metadata = {
  title: "Contact Us | Brainhalf",
  description: "Get in touch with the Brainhalf team. We typically respond within 24 hours.",
  alternates: { canonical: "/contact-us" },
};

export default function ContactPage() {
  return <Contact />;
}
