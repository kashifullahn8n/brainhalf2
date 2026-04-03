import Landing from "@/views/Landing";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Career & Document Suite — Free | Brainhalf",
  description: "Brainhalf: Build ATS-optimized CVs, merge PDFs, redact sensitive data, and extract document insights. 6 professional AI tools, 100% free, 100% private.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "Brainhalf",
        "url": "https://brainhalf.com",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web Browser",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
        "featureList": [
          "AI ATS CV Builder with 12+ Premium Layouts",
          "PDF Merger — merge files in 2 seconds, 100% private",
          "DOCX to PDF Converter — instant, no formatting loss",
          "PII Redactor — permanently erase sensitive data",
          "AI Data Extractor — 98%+ accuracy OCR from any document",
          "AI Document Intelligence — Q&A, summaries, translation"
        ]
      }
    ]
  };

  return (
    <div className="relative z-10 flex flex-col flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="w-full flex flex-col flex-1 min-h-[calc(100vh-4rem)] relative mx-auto overflow-x-hidden">
        <Landing />
      </main>
    </div>
  );
}
