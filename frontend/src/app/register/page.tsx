import { Signup } from "@/views/Signup";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Free Account",
  description:
    "Create a free Brainhalf account for unlimited access to AI CV builder, PDF merger, document converter, and more.",
  robots: { index: false, follow: true },
};

export default function SignupPage() {
  return <Signup />;
}
