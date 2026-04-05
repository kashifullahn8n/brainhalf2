import { Login } from "@/views/Login";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your Brainhalf account. Access your saved CVs, document history, and unlimited AI tools.",
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return <Login />;
}
