
import axios from "axios";
import { api } from "../../../lib/axios";
import type { AuthUser } from "../types/auth.type";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  Message?: string;
  message?: string;
  // false when the account was created but the verification email failed
  emailSent?: boolean;
  user: AuthUser;
}

export interface LoginResponse {
  success: boolean;
  Message: string;
  user: AuthUser;
}

export async function registerUser(
  data: RegisterData,
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    "/api/v1/auth/register",
    data,
  );

  return response.data;
}

export async function loginUser(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>(
    "/api/v1/auth/login",
    credentials,
  );

  return response.data;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await api.get<{
    success: boolean;
    user: AuthUser;
  }>("/api/v1/auth/getme");

  return response.data.user;
}

export async function logoutUser(): Promise<void> {
  await api.post("/api/v1/auth/logout");
}

export function getLoginError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; Message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      error.response?.data?.Message ??
      error.message ??
      "Unable to log in. Please try again."
    );
  }

  return "An unexpected error occurred. Please try again.";
}

export function getRegisterError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; Message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      error.response?.data?.Message ??
      error.message ??
      "Unable to create your account. Please try again."
    );
  }

  return "An unexpected error occurred. Please try again.";
}

// Confirm an email address using the token from the email link
export async function verifyEmail(token: string): Promise<void> {
  await api.post(`/api/v1/auth/verifyemail/${token}`);
}

// Ask for a new verification email
export async function resendVerification(email: string): Promise<void> {
  await api.post("/api/v1/auth/resend-verification", { email });
}

export function getVerifyError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      "Could not verify your email. Please try again."
    );
  }

  return "An unexpected error occurred. Please try again.";
}

// Ask for a password reset email
export async function forgotPassword(email: string): Promise<void> {
  await api.post("/api/v1/auth/forgot-password", { email });
}

// Set a new password using the token from the email link
export async function resetPassword(
  token: string,
  password: string,
): Promise<void> {
  await api.post(`/api/v1/auth/reset-password/${token}`, { password });
}

export function getPasswordError(error: unknown): string {
  if (
    axios.isAxiosError<{
      message?: string;
      errors?: { field: string; message: string }[];
    }>(error)
  ) {
    const data = error.response?.data;

    // Validation problems: show each one
    if (data?.errors?.length) {
      return data.errors.map((item) => item.message).join(". ");
    }

    return data?.message ?? "Something went wrong. Please try again.";
  }

  return "An unexpected error occurred. Please try again.";
}
