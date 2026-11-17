const API_BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const contentType = response.headers.get('content-type');
  const body = contentType?.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new Error(getErrorMessage(body, response.status));
  }

  return body;
}

function getErrorMessage(body, status) {
  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  if (body?.message) {
    return body.message;
  }

  return `Request failed with status ${status}.`;
}

export function signIn(credentials) {
  return request('/auth/signin', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function signUp(user) {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(user),
  });
}

export function saveToken(token) {
  localStorage.setItem('token', token);
}
