/**
 * Authentication Event Utilities
 * 
 * Provides functions for triggering authentication state updates
 * across components when login/logout events occur.
 */

/**
 * Trigger authentication state refresh across all components
 * Call this after successful login or logout operations
 */
export function triggerAuthRefresh() {
  // Dispatch custom event that Navigation component listens for
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('auth-change'));
  }
}

/**
 * Check if user is currently authenticated by calling the /api/auth/me endpoint
 * Returns user data if authenticated, null if not
 */
export async function checkAuthStatus(): Promise<{
  name: string;
  email: string;
  id: string;
} | null> {
  try {
    const res = await fetch("/api/auth/me");

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    return data;
  } catch {
    return null;
  }
}