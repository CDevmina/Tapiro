import React, { useId, useState } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  initialQuery?: string;
}

export function SearchBar({ onSearch, initialQuery = "" }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const id = useId();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSearch} role="search" className="w-full max-w-xl">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <div className="relative">
        <svg
          className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="search"
          id={id}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="block w-full rounded-full border border-stone-200 bg-stone-50 py-2.5 pr-4 pl-10 text-sm transition outline-none focus:border-stone-400 focus:bg-white [&::-webkit-search-cancel-button]:appearance-none"
          placeholder="Search, and the query is sent to Tapiro"
        />
      </div>
    </form>
  );
}
