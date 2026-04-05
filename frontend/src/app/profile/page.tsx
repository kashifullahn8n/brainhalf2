import Profile from "@/views/Profile";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile Settings",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return <Profile />;
}
