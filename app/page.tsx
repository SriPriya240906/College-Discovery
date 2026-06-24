"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        const res = await fetch("/api/auth/me");

        if (res && res.ok) {
          // User is authenticated, redirect to dashboard
          setIsAuthenticated(true);
          router.push("/dashboard");
          return;
        }

        // User is not authenticated, show login/signup page
        setIsAuthenticated(false);
        setIsLoading(false);
      } catch (error) {
        // Handle authentication check errors (network issues, etc.)
        console.error("Authentication check failed:", error);
        setIsAuthenticated(false);
        setIsLoading(false);
      }
    };

    checkAuthAndRedirect();

    // Listen for authentication changes
    const handleAuthChange = () => {
      checkAuthAndRedirect();
    };

    window.addEventListener('auth-change', handleAuthChange);

    return () => {
      window.removeEventListener('auth-change', handleAuthChange);
    };
  }, [router]);

  // If authenticated, don't show login/signup content (for tests)
  if (isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="text-2xl">Redirecting to dashboard...</div>
        </div>
      </main>
    );
  }

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="text-2xl">Loading...</div>
        </div>
      </main>
    );
  }

  // Show login/signup page for unauthenticated users
  return (
    <main className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-6">
          College Discovery Platform
        </h1>

        <p className="text-gray-400 mb-8">
          Find and compare colleges easily
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="bg-blue-600 px-6 py-3 rounded-lg"
          >
            Login
          </Link>

          <Link
            href="/signup"
            className="bg-green-600 px-6 py-3 rounded-lg"
          >
            Signup
          </Link>
        </div>
      </div>
    </main>
  );
}