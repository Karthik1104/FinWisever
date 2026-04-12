const apiBaseUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

function getMissingApiUrlMessage() {
  return 'Missing VITE_API_URL. Set it to your deployed backend URL in Vercel before using AI, chat, or receipt scanning features.';
}

export function buildApiUrl(path) {
  if (!apiBaseUrl) {
    throw new Error(getMissingApiUrlMessage());
  }

  return `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function postJson(path, body) {
  const response = await fetch(buildApiUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}.`);
  }

  return data;
}

export function getApiBaseUrl() {
  return apiBaseUrl;
}

