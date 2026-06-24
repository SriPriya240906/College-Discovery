"use client";

import { useState } from "react";

export default function SearchBar({
  onSearch,
}: {
  onSearch: (value: string) => void;
}) {
  const [search, setSearch] = useState("");

  return (
    <input
      type="text"
      placeholder="Search colleges..."
      value={search}
      onChange={(e) => {
        setSearch(e.target.value);
        onSearch(e.target.value);
      }}
      className="border p-2 rounded w-full mb-6 text-black"
    />
  );
}