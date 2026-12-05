import { useForm, SubmitHandler } from "react-hook-form";
import { StoreCreate } from "../../api/types/data-contracts";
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

interface StoreRegistrationFormProps {
  onSubmit: (storeData: StoreCreate) => void;
  isLoading: boolean;
}

type StoreRegistrationFormData = {
  name: string;
  address?: string;
};

export function StoreRegistrationForm({
  onSubmit,
  isLoading,
}: StoreRegistrationFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<StoreRegistrationFormData>({ mode: "onBlur" });

  const name = watch("name");

  const handleFormSubmit: SubmitHandler<StoreRegistrationFormData> = (data) => {
    onSubmit({
      name: data.name.trim(),
      address: data.address?.trim() || "",
      webhooks: [],
    });
  };

  return (
    <form
      className="space-y-6"
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
    >
      <div>
        <label htmlFor="store-name" className={fieldLabel}>
          Store name
        </label>
        <input
          id="store-name"
          autoFocus
          placeholder="Mercato"
          aria-invalid={!!errors.name}
          className={cx(inputBase, errors.name ? inputBad : inputOk)}
          {...register("name", {
            required: "Your store needs a name.",
            minLength: { value: 2, message: "Use at least 2 characters." },
            maxLength: { value: 100, message: "Keep it under 100 characters." },
          })}
        />
        <p className={errors.name ? fieldError : fieldHint}>
          {errors.name?.message ||
            "Shoppers see this when you ask for access, so use the name they know."}
        </p>
      </div>

      <div>
        <label htmlFor="store-address" className={fieldLabel}>
          Address{" "}
          <span className="font-normal text-gray-600 dark:text-gray-400">
            (optional)
          </span>
        </label>
        <input
          id="store-address"
          placeholder="12 Galle Road, Colombo"
          autoComplete="street-address"
          aria-invalid={!!errors.address}
          className={cx(inputBase, errors.address ? inputBad : inputOk)}
          {...register("address", {
            maxLength: { value: 200, message: "Keep it under 200 characters." },
          })}
        />
        {errors.address && (
          <p className={fieldError}>{errors.address.message}</p>
        )}
      </div>

      <div className="rounded-xl bg-gray-100 p-4 text-sm text-gray-700 dark:bg-gray-900 dark:text-gray-300">
        <p className="font-semibold text-gray-900 dark:text-gray-50">
          How shoppers will see you
        </p>
        <p className="mt-1">
          "<span className="font-semibold">{name?.trim() || "Your store"}</span>{" "}
          wants to personalise your shopping. Allow it to read your interests?"
        </p>
      </div>

      <div className="flex flex-col items-stretch gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Next you'll create your first API key.
        </p>
        <button type="submit" className={primaryBtn} disabled={isLoading}>
          {isLoading ? "Setting up your store..." : "Create my store"}
        </button>
      </div>
    </form>
  );
}
