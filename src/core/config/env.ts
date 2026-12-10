const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error(
    "VITE_API_BASE_URL is not set. Copy .env.example to .env and set it.",
  );
}

const authRedirectBaseUrl = import.meta.env.VITE_AUTH_REDIRECT_BASE_URL || apiBaseUrl;

export const env = {
  apiBaseUrl: apiBaseUrl.replace(/\/$/, ""),
  authRedirectBaseUrl: authRedirectBaseUrl.replace(/\/$/, ""),
};
