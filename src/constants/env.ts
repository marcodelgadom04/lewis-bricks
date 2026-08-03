import { z } from 'zod';

const optionalClientId = z.preprocess(
  (value) => value === '' ? undefined : value,
  z.string().regex(/^[\w-]+\.apps\.googleusercontent\.com$/).optional(),
);

const environmentSchema = z.object({
  apiUrl: z.string().url(),
  googleIosClientId: optionalClientId,
  googleAndroidClientId: optionalClientId,
  googleWebClientId: optionalClientId,
});

const parsedEnvironment = environmentSchema.safeParse({
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

if (!parsedEnvironment.success) {
  const fields = parsedEnvironment.error.issues
    .map((issue) => issue.path.join('.'))
    .filter(Boolean)
    .join(', ');
  throw new Error(`Configuracion publica invalida: ${fields}`);
}

export const appEnv = Object.freeze(parsedEnvironment.data);
