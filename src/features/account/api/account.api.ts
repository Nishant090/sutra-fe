import axios from "axios";

import { api } from "../../../lib/axios";
import type { AuthUser } from "../../auth/types/auth.type";

import type {
  AddressesResponse,
  AddressInput,
  SavedAddress,
} from "../types/account.type";

// ----- Saved addresses (every call returns the updated list) -----

export async function getAddresses(): Promise<SavedAddress[]> {
  const response = await api.get<AddressesResponse>(
    "/api/v1/account/addresses"
  );

  return response.data.addresses;
}

export async function addAddress(data: AddressInput): Promise<SavedAddress[]> {
  const response = await api.post<AddressesResponse>(
    "/api/v1/account/addresses",
    data
  );

  return response.data.addresses;
}

export async function updateAddress(
  addressId: string,
  data: Partial<AddressInput>
): Promise<SavedAddress[]> {
  const response = await api.patch<AddressesResponse>(
    `/api/v1/account/addresses/${addressId}`,
    data
  );

  return response.data.addresses;
}

export async function deleteAddress(
  addressId: string
): Promise<SavedAddress[]> {
  const response = await api.delete<AddressesResponse>(
    `/api/v1/account/addresses/${addressId}`
  );

  return response.data.addresses;
}

// ----- Profile and password -----

export async function updateProfile(name: string): Promise<AuthUser> {
  const response = await api.patch<{ user: AuthUser }>(
    "/api/v1/account/profile",
    { name }
  );

  return response.data.user;
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await api.patch("/api/v1/account/password", {
    currentPassword,
    newPassword,
  });
}

// Turn any error into a message we can show on screen
export function getAccountError(error: unknown): string {
  if (
    axios.isAxiosError<{
      message?: string;
      errors?: { field: string; message: string }[];
    }>(error)
  ) {
    const data = error.response?.data;

    if (data?.errors?.length) {
      return data.errors.map((item) => item.message).join(". ");
    }

    return data?.message ?? "Unable to reach the server. Please try again.";
  }

  return "An unexpected error occurred. Please try again.";
}