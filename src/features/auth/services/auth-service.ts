import { Platform } from "react-native";
import * as Device from "expo-device";
import type { Session } from "@/types/api";
import { api } from "@/services/api-client";

export type SocialLoginResult =
  | { type: "SESSION"; session: Session }
  | {
      type: "LINK_CONFIRMATION_REQUIRED";
      linkToken: string;
      provider: "GOOGLE" | "APPLE";
      expiresInSeconds: number;
    };

export function socialLogin(
  provider: "google" | "apple",
  identityToken: string,
  names?: { firstName?: string; lastName?: string },
) {
  return api<SocialLoginResult>(`/auth/${provider}`, {
    method: "POST",
    body: JSON.stringify({
      identityToken,
      firstName: names?.firstName,
      lastName: names?.lastName,
      platform: Platform.OS,
      deviceName: Device.deviceName ?? `${Platform.OS} device`,
    }),
  });
}

export function passwordLogin(email: string, password: string) {
  return api<Session>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      platform: Platform.OS,
      deviceName: Device.deviceName ?? `${Platform.OS} device`,
    }),
  });
}

export function registerPassword(input: {
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
}) {
  return api<Session>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      ...input,
      email: input.email.trim().toLowerCase(),
      platform: Platform.OS,
      deviceName: Device.deviceName ?? `${Platform.OS} device`,
    }),
  });
}

export function confirmAuthLink(linkToken: string) {
  return api<Session>("/auth/link/confirm", {
    method: "POST",
    body: JSON.stringify({
      linkToken,
      platform: Platform.OS,
      deviceName: Device.deviceName ?? `${Platform.OS} device`,
    }),
  });
}
