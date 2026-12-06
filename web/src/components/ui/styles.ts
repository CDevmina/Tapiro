/* Shared class strings, kept apart from components so fast refresh works. */

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export const fieldLabel =
  "mb-1.5 block text-sm font-semibold text-gray-800 dark:text-gray-100";
export const fieldHint = "mt-1.5 text-sm text-gray-600 dark:text-gray-400";
export const fieldError =
  "mt-1.5 text-sm font-medium text-red-700 dark:text-red-400";
export const inputBase =
  "block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-500 transition focus:ring-2 focus:outline-none dark:bg-gray-950 dark:text-gray-50 dark:placeholder-gray-400";
export const inputOk =
  "border-gray-300 focus:border-blue-600 focus:ring-blue-600/30 dark:border-gray-600 dark:focus:border-blue-400 dark:focus:ring-blue-400/30";
export const inputBad =
  "border-red-500 focus:border-red-600 focus:ring-red-600/30 dark:border-red-400";
export const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:ring-blue-800 dark:disabled:bg-gray-700 dark:disabled:text-gray-400";
export const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-100 focus-visible:ring-4 focus-visible:ring-gray-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:ring-gray-700";
export const linkBtn =
  "inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:text-blue-300 dark:hover:text-blue-200";
