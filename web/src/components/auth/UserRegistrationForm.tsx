import { useState } from "react";
import { HiChevronDown } from "react-icons/hi";
import { UserCreate } from "../../api/types/data-contracts";
import countryData from "../../data/countries.json";
import { Chip, SwitchRow } from "../ui/primitives";
import {
  cx,
  fieldError,
  fieldHint,
  fieldLabel,
  inputBad,
  inputBase,
  inputOk,
  primaryBtn,
} from "../ui/styles";

interface UserRegistrationFormProps {
  onSubmit: (userData: UserCreate) => void;
  isLoading: boolean;
}

const GENDERS = [
  { value: "female", label: "Woman" },
  { value: "male", label: "Man" },
  { value: "non-binary", label: "Non-binary" },
  { value: "prefer_not_to_say", label: "Rather not say" },
] as const;

const INCOMES = [
  { value: "<25k", label: "Under $25k" },
  { value: "25k-50k", label: "$25k to $50k" },
  { value: "50k-100k", label: "$50k to $100k" },
  { value: "100k-200k", label: "$100k to $200k" },
  { value: ">200k", label: "Over $200k" },
  { value: "prefer_not_to_say", label: "Rather not say" },
] as const;

const COUNTRIES = Object.entries(countryData as Record<string, string>)
  .map(([code, name]) => ({ code, name }))
  .sort((a, b) => a.name.localeCompare(b.name));

function validateUsername(value: string): string | null {
  if (!value) return "Pick a username.";
  if (value.length < 3) return "Use at least 3 characters.";
  if (value.length > 15) return "Keep it to 15 characters or fewer.";
  if (!/^[a-zA-Z0-9_-]+$/.test(value))
    return "Only letters, numbers, _ and - work here.";
  return null;
}

export function UserRegistrationForm({
  onSubmit,
  isLoading,
}: UserRegistrationFormProps) {
  const [username, setUsername] = useState("");
  const [touched, setTouched] = useState(false);
  const [dataSharingConsent, setDataSharingConsent] = useState(false);
  const [allowInference, setAllowInference] = useState(true);
  const [showAbout, setShowAbout] = useState(false);
  const [gender, setGender] = useState<string | null>(null);
  const [age, setAge] = useState("");
  const [country, setCountry] = useState("");
  const [income, setIncome] = useState("");

  const usernameError = validateUsername(username);
  const showUsernameError = touched && !!usernameError;
  const ageNumber = age === "" ? null : Number(age);
  const ageError =
    ageNumber !== null &&
    (!Number.isInteger(ageNumber) || ageNumber < 13 || ageNumber > 120)
      ? "Enter a whole number between 13 and 120."
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (usernameError || ageError) return;
    onSubmit({
      username,
      dataSharingConsent,
      allowInference,
      preferences: [],
      gender: (gender as UserCreate["gender"]) || null,
      incomeBracket: (income as UserCreate["incomeBracket"]) || null,
      country: country || null,
      age: ageNumber,
    });
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="username" className={fieldLabel}>
          Username
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-gray-600 dark:text-gray-400">
            @
          </span>
          <input
            id="username"
            autoComplete="username"
            autoFocus
            value={username}
            maxLength={15}
            onChange={(e) => setUsername(e.target.value.trim())}
            onBlur={() => username && setTouched(true)}
            aria-invalid={showUsernameError}
            aria-describedby="username-help"
            placeholder="ava_p"
            className={cx(
              inputBase,
              "pl-8",
              showUsernameError ? inputBad : inputOk,
            )}
          />
        </div>
        <p
          id="username-help"
          className={showUsernameError ? fieldError : fieldHint}
        >
          {showUsernameError
            ? usernameError
            : "3 to 15 letters, numbers, _ or -. Stores never see it."}
        </p>
      </div>

      <fieldset className="space-y-3">
        <legend className={fieldLabel}>Privacy</legend>
        <SwitchRow
          id="consent"
          checked={dataSharingConsent}
          onChange={setDataSharingConsent}
          title="Let stores I approve read my interests"
          description="Even with this on, a store sees nothing until you approve that store by name. You can turn it off any time."
        >
          <details className="group mt-3 text-sm">
            <summary className="flex cursor-pointer list-none items-center gap-1 font-semibold text-blue-700 dark:text-blue-300">
              What a store gets
              <HiChevronDown
                className="h-4 w-4 transition group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-gray-700 dark:text-gray-300">
              <li>Your interest categories and how strong each one is.</li>
              <li>The details you add below, if you add any.</li>
              <li>Never your email, phone number or Auth0 account.</li>
            </ul>
          </details>
        </SwitchRow>
        <SwitchRow
          id="inference"
          checked={allowInference}
          onChange={setAllowInference}
          title="Let Tapiro fill gaps from my activity"
          description="Tapiro can guess things like an age group from what you buy. Guesses are labelled, and you can confirm or remove each one."
        />
      </fieldset>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={() => setShowAbout((v) => !v)}
          aria-expanded={showAbout}
          aria-controls="about-you"
          className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/40"
        >
          <span>
            <span className="block font-semibold text-gray-900 dark:text-gray-50">
              About you{" "}
              <span className="font-normal text-gray-600 dark:text-gray-400">
                (optional)
              </span>
            </span>
            <span className="block text-sm text-gray-600 dark:text-gray-400">
              Helps stores pick sizes, prices and local stock. Skip it if you
              like.
            </span>
          </span>
          <HiChevronDown
            className={cx(
              "h-5 w-5 shrink-0 text-gray-500 transition dark:text-gray-400",
              showAbout && "rotate-180",
            )}
            aria-hidden
          />
        </button>

        {showAbout && (
          <div
            id="about-you"
            className="space-y-5 border-t border-gray-200 px-4 py-4 dark:border-gray-700"
          >
            <div>
              <span className={fieldLabel} id="gender-label">
                Gender
              </span>
              <div
                role="radiogroup"
                aria-labelledby="gender-label"
                className="flex flex-wrap gap-2"
              >
                {GENDERS.map((g) => (
                  <Chip
                    key={g.value}
                    role="radio"
                    selected={gender === g.value}
                    onClick={() =>
                      setGender(gender === g.value ? null : g.value)
                    }
                  >
                    {g.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="age" className={fieldLabel}>
                  Age
                </label>
                <input
                  id="age"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) =>
                    setAge(e.target.value.replace(/\D/g, "").slice(0, 3))
                  }
                  placeholder="29"
                  aria-invalid={!!ageError}
                  className={cx(inputBase, ageError ? inputBad : inputOk)}
                />
                {ageError && <p className={fieldError}>{ageError}</p>}
              </div>
              <div>
                <label htmlFor="country" className={fieldLabel}>
                  Country
                </label>
                <select
                  id="country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={cx(inputBase, inputOk)}
                >
                  <option value="">Choose a country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="income" className={fieldLabel}>
                Yearly household income
              </label>
              <select
                id="income"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className={cx(inputBase, inputOk)}
              >
                <option value="">Choose a range</option>
                {INCOMES.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col items-stretch gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Next you'll pick a few things you like.
        </p>
        <button type="submit" className={primaryBtn} disabled={isLoading}>
          {isLoading ? "Creating your profile..." : "Create my profile"}
        </button>
      </div>
    </form>
  );
}
