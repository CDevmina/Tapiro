import { useState } from "react";
import { HiArrowLeft } from "react-icons/hi";
import { RegistrationTypeSelector } from "./RegistrationTypeSelector";
import { UserRegistrationForm } from "./UserRegistrationForm";
import { StoreRegistrationForm } from "./StoreRegistrationForm";
import {
  useRegisterUser,
  useRegisterStore,
} from "../../api/hooks/useAuthHooks";
import { UserCreate, StoreCreate } from "../../api/types/data-contracts";
import { useAuth } from "../../hooks/useAuth";
import ErrorDisplay from "../common/ErrorDisplay";
import { cx, linkBtn } from "../ui/styles";

type AccountType = "user" | "store";

/*
 * First-run setup after Auth0 sign-in. It used to be a modal that couldn't be
 * closed (with a close button that did nothing); now it's a normal page with
 * a two-step header, so it reads like what it is: finishing sign-up.
 */
export function OnboardingFlow() {
  const { user } = useAuth();
  const [type, setType] = useState<AccountType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const registerUser = useRegisterUser();
  const registerStore = useRegisterStore();

  const firstName = (user?.given_name || user?.name || user?.nickname || "")
    .split(" ")[0]
    .split("@")[0];

  const run = async <T,>(fn: (d: T) => Promise<unknown>, data: T) => {
    setError(null);
    try {
      await fn(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't finish setting up your account. Try again.",
      );
    }
  };

  const step = type ? 2 : 1;
  const steps = [
    "Account type",
    type === "store" ? "Store details" : "Your profile",
  ];

  const heading =
    step === 1
      ? "How will you use Tapiro?"
      : type === "store"
        ? "Tell shoppers who you are"
        : "Set up your profile";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
        {firstName ? `Welcome, ${firstName}` : "Welcome"}
      </p>
      <h1 className="font-display mt-1 text-3xl font-bold text-gray-900 sm:text-4xl dark:text-gray-50">
        {heading}
      </h1>

      <ol
        className="mt-6 flex items-center gap-3 text-sm"
        aria-label="Sign-up steps"
      >
        {steps.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <li key={label} className="flex items-center gap-3">
              {i > 0 && (
                <span
                  aria-hidden
                  className="h-px w-8 bg-gray-300 dark:bg-gray-600"
                />
              )}
              <span
                aria-current={current ? "step" : undefined}
                className={cx(
                  "flex items-center gap-2 font-medium",
                  current
                    ? "text-gray-900 dark:text-gray-50"
                    : "text-gray-600 dark:text-gray-400",
                )}
              >
                <span
                  className={cx(
                    "grid h-6 w-6 place-items-center rounded-full text-xs font-bold",
                    current && "bg-blue-600 text-white dark:bg-blue-500",
                    done && "bg-mint-500 text-gray-950",
                    !current &&
                      !done &&
                      "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
                  )}
                >
                  {done ? "✓" : n}
                </span>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8 dark:border-gray-700/80 dark:bg-gray-800">
        {error && (
          <ErrorDisplay
            title="Sign-up didn't go through"
            message={error}
            className="mb-6"
          />
        )}

        {step === 1 && (
          <RegistrationTypeSelector
            onTypeSelected={(t) => {
              setType(t);
              setError(null);
            }}
          />
        )}

        {step === 2 && (
          <>
            <button
              type="button"
              onClick={() => {
                setType(null);
                setError(null);
              }}
              className={cx(linkBtn, "mb-6")}
            >
              <HiArrowLeft className="h-4 w-4" aria-hidden />
              Change account type
            </button>
            {type === "user" ? (
              <UserRegistrationForm
                onSubmit={(d: UserCreate) => run(registerUser.mutateAsync, d)}
                isLoading={registerUser.isPending}
              />
            ) : (
              <StoreRegistrationForm
                onSubmit={(d: StoreCreate) => run(registerStore.mutateAsync, d)}
                isLoading={registerStore.isPending}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
