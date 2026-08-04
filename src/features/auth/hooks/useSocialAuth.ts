import * as AppleAuthentication from "expo-apple-authentication";
import * as SecureStore from "expo-secure-store";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Platform } from "react-native";
import { router } from "expo-router";

import { useAuthStore } from "@/stores/auth-store";
import { appEnv } from "@/constants/env";
import {
  confirmAuthLink,
  socialLogin,
  type SocialLoginResult,
} from "../services/auth-service";

WebBrowser.maybeCompleteAuthSession();

const appleProfileKey = (userId: string) => `bricks.apple-profile.${userId}`;
const unconfiguredGoogleClientId = "unconfigured.apps.googleusercontent.com";

type AppleProfile = { firstName?: string; lastName?: string };

function askToLinkProvider(provider: "GOOGLE" | "APPLE") {
  const providerName = provider === "GOOGLE" ? "Google" : "Apple";
  return new Promise<boolean>((resolve) => {
    Alert.alert(
      "Ya existe una cuenta con este correo",
      `Detectamos una cuenta de Lewis Bricks con ese correo. Quieres vincular este inicio con ${providerName} para usar ambos metodos?`,
      [
        { text: "Ahora no", style: "cancel", onPress: () => resolve(false) },
        { text: "Vincular", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

async function resolveAppleProfile(
  credential: AppleAuthentication.AppleAuthenticationCredential,
): Promise<AppleProfile> {
  const current: AppleProfile = {
    firstName: credential.fullName?.givenName ?? undefined,
    lastName: credential.fullName?.familyName ?? undefined,
  };
  const key = appleProfileKey(credential.user);
  const cachedRaw = await SecureStore.getItemAsync(key);
  let cached: AppleProfile = {};
  if (cachedRaw) {
    try {
      cached = JSON.parse(cachedRaw) as AppleProfile;
    } catch {
      await SecureStore.deleteItemAsync(key);
    }
  }
  const profile = {
    firstName: current.firstName ?? cached.firstName,
    lastName: current.lastName ?? cached.lastName,
  };
  if (profile.firstName || profile.lastName) {
    await SecureStore.setItemAsync(key, JSON.stringify(profile));
  }
  return profile;
}

export function useSocialAuth() {
  const setSession = useAuthStore((state) => state.setSession);
  const [loading, setLoading] = useState<"google" | "apple" | null>(null);
  const handledToken = useRef<string | null>(null);
  const googleClientId = Platform.select({
    ios: appEnv.googleIosClientId,
    android: appEnv.googleAndroidClientId,
    default: appEnv.googleWebClientId,
  });
  const [googleRequest, googleResponse, promptGoogle] =
    Google.useIdTokenAuthRequest(
      {
        // The provider validates all platform IDs during render. Keep the app usable
        // until the real OAuth client for this platform is configured.
        iosClientId: appEnv.googleIosClientId ?? unconfiguredGoogleClientId,
        androidClientId:
          appEnv.googleAndroidClientId ?? unconfiguredGoogleClientId,
        webClientId: appEnv.googleWebClientId ?? unconfiguredGoogleClientId,
        selectAccount: true,
      },
      { scheme: "bricks" },
    );

  const completeSocialLogin = useCallback(async (result: SocialLoginResult) => {
    if (result.type === "SESSION") {
      await setSession(result.session);
      router.replace("/(tabs)");
      return;
    }
    const accepted = await askToLinkProvider(result.provider);
    if (!accepted) return;
    await setSession(await confirmAuthLink(result.linkToken));
    router.replace("/(tabs)");
  }, [setSession]);

  useEffect(() => {
    const token =
      googleResponse?.type === "success"
        ? googleResponse.params.id_token
        : null;
    if (!token || handledToken.current === token) return;
    handledToken.current = token;
    void socialLogin("google", token)
      .then(completeSocialLogin)
      .catch((error: Error) =>
        Alert.alert("No pudimos iniciar sesion", error.message),
      )
      .finally(() => setLoading(null));
  }, [completeSocialLogin, googleResponse]);

  const google = async () => {
    if (!googleClientId || !googleRequest) {
      Alert.alert(
        "Google aún no está configurado",
        "Esta compilación no tiene un cliente OAuth de Google para esta plataforma.",
      );
      return;
    }
    if (loading) return;
    setLoading("google");
    const result = await promptGoogle();
    if (result.type !== "success") setLoading(null);
  };

  const apple = async () => {
    if (Platform.OS !== "ios" || loading) return;
    setLoading("apple");
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken)
        throw new Error("Apple no devolvio un token valido");
      await completeSocialLogin(
        await socialLogin(
          "apple",
          credential.identityToken,
          await resolveAppleProfile(credential),
        ),
      );
    } catch (error) {
      if ((error as { code?: string }).code !== "ERR_REQUEST_CANCELED") {
        Alert.alert(
          "No pudimos iniciar sesion",
          error instanceof Error ? error.message : "Intenta de nuevo",
        );
      }
    } finally {
      setLoading(null);
    }
  };

  return {
    google,
    apple,
    loading,
    googleReady: Boolean(googleClientId && googleRequest),
  };
}
