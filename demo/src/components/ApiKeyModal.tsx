import React, { useState } from "react";

interface ApiKeyModalProps {
  isOpen: boolean;
  onSubmit: (apiKey: string) => void;
  currentApiKey?: string | null; // Optional: To prefill or show current key
}

export function ApiKeyModal({
  isOpen,
  onSubmit,
  currentApiKey,
}: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState(currentApiKey || "");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      setError("Please enter a valid API Key.");
      return;
    }
    setError("");
    onSubmit(apiKey.trim());
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
        <h2 className="mb-3 font-serif text-3xl leading-tight text-stone-900">
          Connect the shop to Tapiro
        </h2>
        <p className="mb-6 text-sm text-stone-600">
          Paste an API key from the store dashboard in Tapiro. It is kept in
          memory and forgotten when you close the tab.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="apiKeyInput"
              className="mb-2 block text-sm font-medium text-stone-900"
            >
              API Key
            </label>
            <input
              type="text" // Changed from password for visibility as requested
              id="apiKeyInput"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="block w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-500 focus:bg-white"
              placeholder="Enter your API key"
              required
            />
            {error && (
              <p className="mt-2 text-xs text-orange-700">
                {error}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-forest px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-forest/90"
          >
            Connect
          </button>
        </form>
      </div>
    </div>
  );
}
