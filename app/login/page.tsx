"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { triggerAuthRefresh } from "../../lib/auth-events";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Login failed");
        return;
      }

      setMessage("✅ Login successful");

      // Trigger authentication state refresh across components
      triggerAuthRefresh();

      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (error) {
      setMessage("Something went wrong");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="w-full max-w-md border border-gray-700 rounded-2xl p-8 shadow-lg bg-gray-900">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Login
        </h1>

        <form onSubmit={handleLogin} className="space-y-5">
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
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              className="w-full p-3 rounded-lg border border-gray-400 bg-white text-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 p-3 rounded-lg font-semibold"
          >
            Login
          </button>
        </form>

        {message && (
          <p className="mt-4 text-center">
            {message}
          </p>
        )}

        <p className="text-center mt-6 text-gray-400">
          Don't have an account?{" "}
          <a
            href="/signup"
            className="text-blue-400 hover:underline"
          >
            Sign Up
          </a>
        </p>
      </div>
    </main>
  );
}