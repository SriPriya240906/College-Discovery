"use client";

import { useState } from "react";

export default function ProfileButton({
  user,
}: {
  user: {
    name: string;
    email: string;
  };
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="bg-blue-600 px-4 py-2 rounded-lg"
      >
        👤 Profile
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-gray-900 border border-gray-700 rounded-xl p-4 z-50">
          <h3 className="font-bold text-lg mb-3">
            User Profile
          </h3>

          <p>
            <strong>Name:</strong> {user.name}
          </p>

          <p>
            <strong>Email:</strong> {user.email}
          </p>
        </div>
      )}
    </div>
  );
}