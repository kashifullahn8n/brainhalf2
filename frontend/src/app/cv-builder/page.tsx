import { Metadata } from "next";
import CVBuilderClient from "./CVBuilderClient";

export const metadata: Metadata = {
  title: "Free AI CV Builder - ATS-Optimized Resume Templates",
  description:
    "Build a professional, ATS-optimized CV in minutes with 12+ premium templates. AI-powered rewrites, ATS scoring, and career coaching included. 100% free.",
  alternates: { canonical: "/cv-builder" },
  openGraph: {
    title: "Free AI CV Builder - 12+ ATS-Optimized Templates | Brainhalf",
    description:
      "Build a professional CV in minutes with AI rewrites, ATS scoring, and 12+ premium templates. Free forever.",
  },
};

export default function CVBuilderPage() {
  return <CVBuilderClient />;
}
