import { Disclaimer } from "@/views/LegalPages";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Brainhalf Disclaimer: Important information about our AI-powered tools and professional document services.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return <Disclaimer />;
}
