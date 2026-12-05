const rawBase = import.meta.env.BASE_URL || '/';
const BASE = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export function apiUrl(endpoint) {
  const clean = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${BASE}${clean}`;
}

export async function apiRequest(endpoint, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const isJsonBody = body && typeof body === 'object' && !(body instanceof FormData);

  const response = await fetch(apiUrl(endpoint), {
    credentials: 'include',
    ...rest,
    headers: {
      ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: isJsonBody ? JSON.stringify(body) : body,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    const err = new Error(data?.error || data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

/**
 * Read a File as a Data URL for JSON-based local disk upload.
 */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(file, folder = 'products') {
  const dataUrl = await fileToDataUrl(file);
  return apiRequest('api/upload', {
    method: 'POST',
    body: {
      folder,
      filename: file.name,
      dataUrl,
    },
  });
}
