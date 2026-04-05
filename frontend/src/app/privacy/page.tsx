import { PrivacyPolicy } from "@/views/LegalPages";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Brainhalf Privacy Policy: Learn how we protect your data. Zero files stored after processing, no data sold, 256-bit AES encryption.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
