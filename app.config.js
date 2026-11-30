// The installed iOS app must register the same callback scheme it sends to Google.
module.exports = ({ config }) => {
  const clientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const googleScheme = clientId?.split('.').reverse().join('.');
  const schemes = [config.ios?.scheme ?? config.scheme ?? []].flat();
  if (process.env.EAS_BUILD_PROFILE === 'production') {
    const url = new URL(process.env.EXPO_PUBLIC_API_URL || '');
    if (url.protocol !== 'https:' || url.pathname.replace(/\/$/, '') !== '/api/v1') {
      throw new Error('EXPO_PUBLIC_API_URL must be the HTTPS API endpoint ending in /api/v1.');
    }
    const platform = process.env.EAS_BUILD_PLATFORM;
    const id = platform === 'android' ? process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID : clientId;
    if (platform && !id?.endsWith('.apps.googleusercontent.com')) {
      throw new Error('Missing Google OAuth client ID for ' + platform);
    }
  }
  return { ...config, ios: { ...config.ios, scheme: [...new Set([...schemes, ...(googleScheme ? [googleScheme] : [])])] } };
};
