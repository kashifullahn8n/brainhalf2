import { Metadata } from "next";
import AICareerClient from "./AICareerClient";

export const metadata: Metadata = {
  title: "AI Career Strategist - Personal Career Coach",
  description:
    "Talk to an AI career strategist for resume advice, interview prep, job search strategy, and professional growth coaching. Free and private.",
  alternates: { canonical: "/ai-career-strategist" },
};

export default function AICareerStrategistPage() {
  return <AICareerClient />;
}
