import CVBuilderRoot from "@/views/CVBuilder/Root";

export const metadata = {
  title: "AI CV Builder | Brainhalf",
  description: "Create a professional, ATS-optimized CV in minutes with our AI builder.",
};

export default function CVBuilderLayout({ children }: { children: React.ReactNode }) {
  return <CVBuilderRoot>{children}</CVBuilderRoot>;
}
