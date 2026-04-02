"use client";
import { useState, useCallback } from 'react';

const STORAGE_PREFIX = 'bh_usage_';

interface UseFreemiumOptions {
  /** Unique key for this tool (e.g. 'pdf_merger', 'extractor') */
  toolKey: string;
  /** Maximum free uses allowed before login required */
  freeLimit: number;
  /** Whether the user is authenticated */
  isAuthenticated: boolean;
}

interface UseFreemiumReturn {
  /** Current usage count */
  usageCount: number;
  /** Whether the user has reached the free limit */
  isLimitReached: boolean;
  /** Remaining free uses */
  remaining: number;
  /** Increment usage count. Returns true if allowed, false if limit reached */
  incrementUsage: () => boolean;
  /** Check if the next action is allowed (without incrementing) */
  canUse: boolean;
  /** Show the auth prompt */
  showAuthPrompt: boolean;
  /** Set auth prompt visibility */
  setShowAuthPrompt: (show: boolean) => void;
}

/**
 * Hook to manage freemium usage limits per tool.
 * Tracks usage in localStorage for non-authenticated users.
 * Authenticated users have unlimited access.
 */
export function useFreemium({ toolKey, freeLimit, isAuthenticated }: UseFreemiumOptions): UseFreemiumReturn {
  const storageKey = `${STORAGE_PREFIX}${toolKey}`;

  const getStoredCount = (): number => {
    if (isAuthenticated) return 0;
    try {
      const stored = localStorage.getItem(storageKey);
      if (!stored) return 0;
      const data = JSON.parse(stored);
      // Reset count if it's a new day
      const today = new Date().toDateString();
      if (data.date !== today) {
        localStorage.removeItem(storageKey);
        return 0;
      }
      return data.count || 0;
    } catch {
      return 0;
    }
  };

  const [usageCount, setUsageCount] = useState<number>(getStoredCount);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const isLimitReached = !isAuthenticated && usageCount >= freeLimit;
  const remaining = isAuthenticated ? Infinity : Math.max(0, freeLimit - usageCount);
  const canUse = isAuthenticated || usageCount < freeLimit;

  const incrementUsage = useCallback((): boolean => {
    if (isAuthenticated) return true;

    const currentCount = getStoredCount();
    if (currentCount >= freeLimit) {
      setShowAuthPrompt(true);
      return false;
    }

    const newCount = currentCount + 1;
    const today = new Date().toDateString();
    localStorage.setItem(storageKey, JSON.stringify({ count: newCount, date: today }));
    setUsageCount(newCount);

    if (newCount >= freeLimit) {
      setShowAuthPrompt(true);
    }

    return true;
  }, [isAuthenticated, freeLimit, storageKey]);

  return {
    usageCount,
    isLimitReached,
    remaining,
    incrementUsage,
    canUse,
    showAuthPrompt,
    setShowAuthPrompt,
  };
}
