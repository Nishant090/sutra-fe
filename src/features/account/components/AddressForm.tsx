import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "../../../components/ui/Button";
import FormField from "../../../components/ui/form/FormField";
import Input from "../../../components/ui/form/Input";
import { PROVINCES } from "../../orders/constants";
import { getAccountError } from "../api/account.api";
import {
  addressSchema,
  type AddressFormValues,
} from "../schemas/account.schema";

interface AddressFormProps {
  initial: AddressFormValues;
  submitLabel: string;
  onSubmit: (values: AddressFormValues) => Promise<void>;
  onCancel: () => void;
}

// Used to add a new address and to edit an existing one
export default function AddressForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: AddressFormProps) {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: initial,
  });

  const submit = async (values: AddressFormValues) => {
    setServerError("");

    try {
      await onSubmit(values);
      // The parent closes the form when it is done
    } catch (error: unknown) {
      setServerError(getAccountError(error));
    }
  };

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="rounded-xl border border-border bg-white p-5 sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          {...register("label")}
          label="Label (optional)"
          placeholder="Home, Office..."
          disabled={isSubmitting}
          error={errors.label?.message}
        />

        <Input
          {...register("fullName")}
          label="Full name"
          autoComplete="name"
          required
          disabled={isSubmitting}
          error={errors.fullName?.message}
        />

        <Input
          {...register("phone")}
          label="Phone number"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="98XXXXXXXX"
          autoComplete="tel"
          required
          disabled={isSubmitting}
          error={errors.phone?.message}
        />

        <FormField
          label="Province"
          htmlFor="address-province"
          required
          error={errors.province?.message}
        >
          <select
            {...register("province")}
            id="address-province"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.province)}
            className={[
              "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-text-primary",
              "transition-colors focus:border-primary focus:outline-none",
              "focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100",
              errors.province ? "border-danger" : "border-border",
            ].join(" ")}
          >
            <option value="">Select province</option>
            {PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </FormField>

        <Input
          {...register("district")}
          label="District"
          required
          disabled={isSubmitting}
          error={errors.district?.message}
        />

        <Input
          {...register("municipality")}
          label="Municipality"
          required
          disabled={isSubmitting}
          error={errors.municipality?.message}
        />

        <Input
          {...register("ward")}
          label="Ward number"
          inputMode="numeric"
          maxLength={2}
          required
          disabled={isSubmitting}
          error={errors.ward?.message}
        />

        <div className="sm:col-span-2">
          <Input
            {...register("street")}
            label="Street address"
            autoComplete="street-address"
            required
            disabled={isSubmitting}
            error={errors.street?.message}
          />
        </div>

        <div className="sm:col-span-2">
          <Input
            {...register("landmark")}
            label="Landmark (optional)"
            placeholder="Near a temple, school, shop..."
            disabled={isSubmitting}
            error={errors.landmark?.message}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-text-primary sm:col-span-2">
          <input
            type="checkbox"
            {...register("isDefault")}
            disabled={isSubmitting}
          />
          Use as my default address
        </label>
      </div>

      {serverError && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-danger/20 bg-red-50 px-3 py-2.5 text-sm text-danger"
        >
          {serverError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>

        <Button
          type="button"
          variant="secondary"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}