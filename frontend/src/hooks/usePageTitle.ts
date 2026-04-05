"use client";
import { useEffect } from "react";

/**
 * Lightweight client-side page title setter.
 * Replaces react-helmet for dynamic title changes in client components.
 */
export function usePageTitle(title?: string) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | Brainhalf`;
    }
  }, [title]);
}
