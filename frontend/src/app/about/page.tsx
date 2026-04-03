import About from "@/views/About";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Brainhalf — Built for the Modern Professional",
  description: "Learn about Brainhalf's mission to build privacy-first, AI-powered career and document tools for professionals worldwide.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <About />;
}
