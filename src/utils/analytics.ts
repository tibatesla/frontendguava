// Use an empty string or a specific production URL as a fallback to avoid 
// unnecessary "failed to fetch" errors on localhost:5000 in production environments
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

export type LeadStage = 'visit' | 'view_room' | 'start_booking' | 'payment_redirect';

/**
 * Tracks user progress anonymously. 
 * Improvements: 
 * 1. Checks if BACKEND_URL exists before attempting fetch to prevent console noise.
 * 2. Uses a non-blocking approach.
 */
export const trackLead = async (stage: LeadStage, data?: any) => {
  // If no backend URL is provided (e.g., in local development without a .env),
  // we exit early to avoid "Failed to fetch" console errors.
  if (!BACKEND_URL) return;

  try {
    let sessionId = localStorage.getItem('anon_lead_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem('anon_lead_id', sessionId);
    }

    // We don't "await" this fetch in a way that blocks the UI, 
    // ensuring the user experience remains smooth.
    fetch(`${BACKEND_URL}/api/admin/analytics/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        stage,
        timestamp: new Date().toISOString(),
        ...data
      }),
    }).catch(err => {
        // Silently catch network errors in production so they don't impact the user
        if (import.meta.env.DEV) {
            console.error("Lead tracking failed:", err);
        }
    });
  } catch (err) {
    if (import.meta.env.DEV) {
        console.error("Session initialization failed:", err);
    }
  }
};