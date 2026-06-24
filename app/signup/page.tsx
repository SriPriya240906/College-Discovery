"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { triggerAuthRefresh } from "../../lib/auth-events";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    // Validation
    if (!name.trim()) {
      setMessage("Name is required");
      setIsLoading(false);
      return;
    }

    if (!email.trim()) {
      setMessage("Email is required");
      setIsLoading(false);
      return;
    }

    if (!password) {
      setMessage("Password is required");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Signup failed");
        setIsLoading(false);
        return;
      }

      setMessage("✅ Signup successful! Redirecting to dashboard...");
      
      // Trigger authentication state refresh across components
      triggerAuthRefresh();

      // Clear form
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      // Redirect to dashboard since user is now logged in
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="w-full max-w-md border border-gray-700 rounded-2xl p-8 shadow-lg bg-gray-900">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Sign Up
        </h1>

        <form onSubmit={handleSignup} className="space-y-5" noValidate>
          <div>
            <label className="block mb-2 font-medium">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full p-3 rounded-lg border border-gray-400 bg-white text-black"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="w-full p-3 rounded-lg border border-gray-400 bg-white text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password (min 6 characters)"
              className="w-full p-3 rounded-lg border border-gray-400 bg-white text-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Confirm Password
            </label>

            <input
              type="password"
              placeholder="Confirm your password"
              className="w-full p-3 rounded-lg border border-gray-400 bg-white text-black"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed p-3 rounded-lg font-semibold transition-colors"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <p className={`mt-4 text-center ${
            message.includes("✅") ? "text-green-400" : "text-red-400"
          }`}>
            {message}
          </p>
        )}

        <p className="text-center mt-6 text-gray-400">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-blue-400 hover:underline"
          >
            Login
          </a>
        </p>
      </div>
    </main>
  );
}