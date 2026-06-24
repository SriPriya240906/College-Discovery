"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProfileButton from "./ProfileButton";

export default function Navigation() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
  } | null>(null);

  const checkAuth = async () => {
    try {
      const res = await fetch("/api/auth/me");

      if (!res.ok) {
        setUser(null);
        return;
      }

      const data = await res.json();

      setUser({
        name: data.name,
        email: data.email,
      });
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    checkAuth();

    // Add event listener for authentication changes
    const handleAuthChange = () => {
      checkAuth();
    };

    // Listen for custom authentication events
    window.addEventListener('auth-change', handleAuthChange);

    // Listen for storage changes (for cross-tab synchronization)
    window.addEventListener('storage', handleAuthChange);

    // Listen for focus events to check auth when user returns to tab
    window.addEventListener('focus', handleAuthChange);

    return () => {
      window.removeEventListener('auth-change', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('focus', handleAuthChange);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      // Clear user state immediately
      setUser(null);

      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('auth-change'));

      // Redirect to login page
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
      // Still clear state and redirect on error
      setUser(null);
      window.location.href = "/login";
    }
  };

  return (
    <nav className="bg-gradient-to-r from-black to-gray-900 text-white border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link
          href={user ? "/dashboard" : "/"}
          className="text-3xl font-bold"
        >
          🎓 CollegeHub
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/compare">
            Compare
          </Link>

          {user && (
            <Link href="/wishlist">
              ❤️ Wishlist
            </Link>
          )}

          {!user ? (
            <>
              <Link
                href="/login"
                className="bg-blue-600 px-4 py-2 rounded-lg"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="bg-green-600 px-4 py-2 rounded-lg"
              >
                Signup
              </Link>
            </>
          ) : (
            <>
              <ProfileButton user={user} />

              <button
                onClick={handleLogout}
                className="bg-red-600 px-4 py-2 rounded-lg"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}