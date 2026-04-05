import type { Metadata } from "next";
import { Login } from "@/views/Login";

export const metadata: Metadata = {
  title: "Sign In | Brainhalf",
  description: "Sign in to your Brainhalf account to access your saved CVs, documents, and AI tools.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return <Login />;
}
