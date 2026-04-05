import type { Metadata } from "next";
import Dashboard from "@/views/Dashboard";

export const metadata: Metadata = {
  title: "Dashboard | Brainhalf",
  description: "Your Brainhalf dashboard. Manage saved CVs, documents, and access all AI-powered career tools.",
};

export default function DashboardPage() {
  return <Dashboard />;
}
