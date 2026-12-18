import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/form/Input";
import { useAuthStore } from "../../auth/store/auth.store";
import { getAccountError, updateProfile } from "../api/account.api";
import {
  profileSchema,
  type ProfileFormValues,
} from "../schemas/account.schema";

export default function ProfileSection() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [serverError, setServerError] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "" },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    setServerError("");
    setIsSaved(false);

    try {
      const updated = await updateProfile(values.name);

      // The header ("Hi, Ram") reads the name from here
      setUser(updated);
      setIsSaved(true);
    } catch (error: unknown) {
      setServerError(getAccountError(error));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-text-primary">Profile</h2>

      <p className="mt-1 text-sm text-text-secondary">
        Your name appears on your reviews (as first name and last initial).
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 max-w-md space-y-5"
      >
        <Input
          {...register("name")}
          label="Full name"
          autoComplete="name"
          required
          disabled={isSubmitting}
          error={errors.name?.message}
        />

        <div>
          <Input
            name="email"
            label="Email address"
            defaultValue={user?.email ?? ""}
            disabled
          />

          <p className="mt-1.5 text-xs text-text-secondary">
            Your email can't be changed here.
          </p>
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-lg border border-danger/20 bg-red-50 px-3 py-2.5 text-sm text-danger"
          >
            {serverError}
          </p>
        )}

        {isSaved && (
          <p
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-success"
          >
            Your profile has been updated.
          </p>
        )}

        <Button type="submit" loading={isSubmitting}>
          Save changes
        </Button>
      </form>
    </div>
  );
}