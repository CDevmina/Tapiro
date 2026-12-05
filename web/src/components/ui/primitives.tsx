import { ReactNode } from "react";
import { HiCheck } from "react-icons/hi";
import { cx } from "./styles";

/*
 * Small building blocks shared by onboarding, the dashboards and settings.
 * They exist so every page uses the same surface, text and focus colours
 * instead of each one picking its own greys.
 */

export function Panel({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag
      className={cx(
        "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 dark:border-gray-700/80 dark:bg-gray-800",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function PanelHeader({
  title,
  description,
  icon,
  action,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold text-gray-900 dark:text-gray-50">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
              {description}
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* A pill that toggles on and off. Used for quick answers and filters. */
export function Chip({
  selected,
  onClick,
  children,
  role = "checkbox",
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  role?: "checkbox" | "radio";
  className?: string;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none",
        selected
          ? "border-blue-600 bg-blue-600 text-white dark:border-blue-400 dark:bg-blue-500"
          : "border-gray-300 bg-white text-gray-800 hover:border-gray-400 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:hover:border-gray-500 dark:hover:bg-gray-700",
        className,
      )}
    >
      {selected && <HiCheck className="h-4 w-4" aria-hidden />}
      {children}
    </button>
  );
}

/* A large tappable card with a check badge, for "pick one" choices. */
export function ChoiceCard({
  selected,
  onClick,
  children,
  role = "radio",
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  role?: "radio" | "checkbox";
  className?: string;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={cx(
        "relative w-full rounded-2xl border-2 p-5 text-left transition focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:outline-none dark:focus-visible:ring-blue-800",
        selected
          ? "border-blue-600 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/50"
          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-900/60",
        className,
      )}
    >
      <span
        aria-hidden
        className={cx(
          "absolute top-4 right-4 grid h-6 w-6 place-items-center rounded-full border-2 transition",
          selected
            ? "border-blue-600 bg-blue-600 text-white dark:border-blue-400 dark:bg-blue-400 dark:text-gray-950"
            : "border-gray-300 dark:border-gray-600",
        )}
      >
        {selected && <HiCheck className="h-4 w-4" />}
      </span>
      {children}
    </button>
  );
}

/* A labelled on/off switch row with room for an explanation. */
export function SwitchRow({
  id,
  checked,
  onChange,
  title,
  description,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex items-start justify-between gap-4">
        <div>
          <label
            htmlFor={id}
            className="cursor-pointer font-semibold text-gray-900 dark:text-gray-50"
          >
            {title}
          </label>
          {description && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {description}
            </p>
          )}
        </div>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={cx(
            "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-4 focus-visible:ring-blue-300 focus-visible:outline-none dark:focus-visible:ring-blue-800",
            checked
              ? "bg-blue-600 dark:bg-blue-500"
              : "bg-gray-300 dark:bg-gray-600",
          )}
        >
          <span
            className={cx(
              "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
              checked ? "translate-x-5.5" : "translate-x-0.5",
            )}
          />
        </button>
      </div>
      {children}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700/80 dark:bg-gray-800">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
          {label}
        </p>
        {icon && (
          <span className="text-gray-600 dark:text-gray-400">{icon}</span>
        )}
      </div>
      <p className="font-display mt-2 text-2xl font-semibold text-gray-900 dark:text-gray-50">
        {value}
      </p>
      {hint && (
        <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{hint}</p>
      )}
    </div>
  );
}

/* Horizontal bar used for interest strength, sized 0..1 */
export function StrengthBar({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      className={cx(
        "h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700",
        className,
      )}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div
        className="to-mint-500 h-full rounded-full bg-gradient-to-r from-blue-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
