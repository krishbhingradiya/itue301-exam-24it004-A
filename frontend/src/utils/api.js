const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

/**
 * Reusable Fetch wrapper for MediSlot backend API calls.
 */
export async function apiRequest(endpoint, { method = 'GET', body, token } = {}) {
  let response;

  try {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const networkError = new Error('Server is currently unavailable. Please try again later.');
    networkError.status = 0;
    throw networkError;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const safeMessage =
      response.status >= 500
        ? 'Something went wrong on the server. Please try again.'
        : data.message || `Request failed (${response.status}).`;
    const error = new Error(safeMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}
