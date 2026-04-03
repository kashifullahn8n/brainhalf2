import { BlogList } from "@/views/Blog/BlogList";
import { blogService } from "@/services/blogService";
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Insights — Expert Tips & Career Guides | Brainhalf",
  description: "The Brainhalf blog: Advanced guides on AI productivity, CV writing, document intelligence, and digital privacy.",
};

export default async function BlogListPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ q?: string; category?: string; page?: string }> 
}) {
  const { q = "", category = "", page = "0" } = await searchParams;
  
  // Server-side fetch
  let initialBlogs = [];
  try {
    const res = await blogService.getBlogs(Number(page), 12, q, category);
    initialBlogs = res.data || [];
  } catch (error) {
    console.error("Failed to fetch blogs:", error);
  }

  return <BlogList initialBlogs={initialBlogs} />;
}
