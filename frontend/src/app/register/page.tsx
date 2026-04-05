import type { Metadata } from "next";
import { Signup } from "@/views/Signup";

export const metadata: Metadata = {
  title: "Create Account | Brainhalf",
  description: "Create a free Brainhalf account to unlock unlimited CV storage, AI tools, and priority processing.",
  alternates: { canonical: "/register" },
};

export default function SignupPage() {
  return <Signup />;
}
