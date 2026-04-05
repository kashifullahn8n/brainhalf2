"use client";

import { useEffect } from "react";

/**
 * Sets document.title on the client side for pages that are client components
 * and cannot export Next.js Metadata API objects.
 */
export function usePageTitle(title: string) {
  useEffect(() => {
    const prev = document.title;
    document.title = title.includes("|") ? title : `${title} | Brainhalf`;
    return () => {
      document.title = prev;
    };
  }, [title]);
}
