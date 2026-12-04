import React, { useState } from "react";

interface UserEmailModalProps {
  isOpen: boolean;
  onSubmit: (email: string) => void;
}

export function UserEmailModal({ isOpen, onSubmit }: UserEmailModalProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    onSubmit(email);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
        <h2 className="mb-3 font-serif text-3xl leading-tight text-stone-900">
          Who is shopping?
        </h2>
        <p className="mb-6 text-sm text-stone-600">
          Enter the email of a Tapiro shopper. The shop sends their clicks and
          purchases to Tapiro and asks for their preferences back.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="emailInput"
              className="mb-2 block text-sm font-medium text-stone-900"
            >
              Email Address
            </label>
            <input
              type="email"
              id="emailInput"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-500 focus:bg-white"
              placeholder="you@example.com"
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
            Continue
          </button>
        </form>
        {/* Optional: Add a 'skip' button if needed */}
        {/* <button
           type="button"
           onClick={() => onSubmit('')} // Pass empty string or handle skip logic
           className="mt-2 w-full text-center text-sm text-gray-500 hover:underline dark:text-gray-400"
         >
           Skip for now
         </button> */}
      </div>
    </div>
  );
}
