import { useState } from "react";
import {
  HiArrowRight,
  HiOutlineShoppingBag,
  HiOutlineCode,
} from "react-icons/hi";
import { ChoiceCard } from "../ui/primitives";
import { primaryBtn } from "../ui/styles";

type AccountType = "user" | "store";

interface RegistrationTypeSelectorProps {
  onTypeSelected: (type: AccountType) => void;
}

const OPTIONS: {
  type: AccountType;
  title: string;
  blurb: string;
  points: string[];
  Icon: typeof HiOutlineShoppingBag;
}[] = [
  {
    type: "user",
    title: "I'm a shopper",
    blurb:
      "Keep one profile of what you like and decide which shops can read it.",
    points: [
      "Pick your interests in about a minute",
      "Approve or block each store",
      "See and delete what stores sent",
    ],
    Icon: HiOutlineShoppingBag,
  },
  {
    type: "store",
    title: "I run a store",
    blurb:
      "Read the preferences of shoppers who allow you, through the Store API.",
    points: [
      "Create API keys for your site",
      "Get a Connect with Tapiro link",
      "Track every call your keys make",
    ],
    Icon: HiOutlineCode,
  },
];

export function RegistrationTypeSelector({
  onTypeSelected,
}: RegistrationTypeSelectorProps) {
  const [selected, setSelected] = useState<AccountType | null>(null);

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Account type"
        className="grid gap-4 sm:grid-cols-2"
      >
        {OPTIONS.map(({ type, title, blurb, points, Icon }) => (
          <ChoiceCard
            key={type}
            selected={selected === type}
            onClick={() => setSelected(type)}
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">
              <Icon className="h-6 w-6" aria-hidden />
            </span>
            <span className="font-display mt-4 block text-lg font-semibold text-gray-900 dark:text-gray-50">
              {title}
            </span>
            <span className="mt-1 block text-sm text-gray-700 dark:text-gray-300">
              {blurb}
            </span>
            <ul className="mt-4 space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
              {points.map((p) => (
                <li key={p} className="flex gap-2">
                  <span
                    aria-hidden
                    className="bg-mint-500 mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  {p}
                </li>
              ))}
            </ul>
          </ChoiceCard>
        ))}
      </div>

      <div className="mt-6 flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          You can't switch type later, so pick the one that fits.
        </p>
        <button
          type="button"
          className={`${primaryBtn} w-full sm:w-auto`}
          disabled={!selected}
          onClick={() => selected && onTypeSelected(selected)}
        >
          Continue <HiArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
