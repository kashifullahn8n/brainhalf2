/**
 * Lightweight analytics module for GA4 event tracking.
 * Wraps window.gtag to provide type-safe, consistent event firing.
 */
export const trackEvent = (
  eventName: string,
  params?: Record<string, string | number | boolean>
) => {
  // Google Analytics 4
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
  // Console log in dev for debugging
  if (process.env.NODE_ENV === "development") {
    console.log(`[Analytics] ${eventName}`, params);
  }
};

// Pre-defined event helpers for type safety
export const analytics = {
  signupComplete: (method: string) =>
    trackEvent('signup_complete', { method }),

  cvCreated: (templateId: string) =>
    trackEvent('cv_created', { template_id: templateId }),

  cvDownloaded: (templateId: string, format: string = 'pdf') =>
    trackEvent('cv_downloaded', { template_id: templateId, format }),

  toolUsed: (toolName: string, fileCount: number = 1) =>
    trackEvent('tool_used', { tool_name: toolName, file_count: fileCount }),

  aiChatSent: (messageLength: number) =>
    trackEvent('ai_chat_sent', { message_length: messageLength }),

  pricingCtaClick: (tier: string, buttonText: string) =>
    trackEvent('pricing_cta_click', { tier, button_text: buttonText }),
};
