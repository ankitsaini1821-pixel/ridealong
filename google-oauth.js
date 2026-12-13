export const ANDROID_GOOGLE_REDIRECT = 'com.ridealong.app://auth/google';

export function parseAndroidGoogleReturn(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol !== 'com.ridealong.app:' || url.host !== 'auth' ||
      url.pathname !== '/google' || url.username || url.password) return null;

  const fragment = new URLSearchParams(url.hash.slice(1));
  if (url.searchParams.has('error') || fragment.has('error')) {
    return { error: 'Google sign-in was cancelled or could not finish. Please try again.' };
  }

  const codes = url.searchParams.getAll('code');
  return codes.length === 1 && codes[0] ? { code: codes[0] } : null;
}
