// Authentication is mapped under /api in Spring; the resource controllers
// are mapped directly at /areas and /ParkingFacility.
const API_BASE_URL = '';

async function request(endpoint, options = {}) {
  const storedToken = localStorage.getItem('token');
  // Spring returns the JWT as a plain string, while some configurations may
  // return it as { token: "..." } or a JSON-quoted string. Normalize all
  // supported forms before building the Authorization header.
  let token = storedToken;
  try {
    const parsed = storedToken ? JSON.parse(storedToken) : null;
    token = typeof parsed === 'string' ? parsed : parsed?.token ?? storedToken;
  } catch {
    token = storedToken;
  }
  token = token?.trim();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
  return request('/api/auth/signin', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function signUp(user) {
  return request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(user),
  });
}

export function saveToken(token) {
  const normalizedToken = typeof token === 'string'
    ? token.replace(/^"|"$/g, '').trim()
    : token?.token;
  if (normalizedToken) {
    localStorage.setItem('token', normalizedToken);
  }
}

export function getCurrentUser() {
  return request('/api/auth/me');
}

export function createArea(area) {
  return request('/areas', {
    method: 'POST',
    body: JSON.stringify(area)
  });
}

export function createParkingFacility(facility) {
  return request('/ParkingFacility', {
    method: 'POST',
    body: JSON.stringify(facility),
  });
}

export async function uploadFacilityImage(facilityId, image) {
  const token = localStorage.getItem('token');
  const formData = new FormData();
  formData.append('image', image);
  const response = await fetch(`/ParkingFacility/${facilityId}/image`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body?.message || 'Image upload failed.');
  return body;
}

export function getAreas() {
  return request('/areas');
}

export function getParkingFacilities() {
  return request('/ParkingFacility');
}

export function createReservation(reservation) {
  return request('/reservations', {
    method: 'POST',
    body: JSON.stringify(reservation),
  });
}

export function getReservations() {
  return request('/reservations');
}

export function getVehicles() {
  return request('/vehicles');
}

export function createVehicle(vehicle) {
  return request('/vehicles', {
    method: 'POST',
    body: JSON.stringify(vehicle),
  });
}

export function getAvailableParkingSpots(parkingFacilityId, startTime, endTime) {
  const query = new URLSearchParams({ parkingFacilityId, startTime, endTime });
  return request(`/ParkingFacility/available-spots?${query.toString()}`);
}

export function startReservationPayment(reservationId) {
  return request(`/reservations/${reservationId}/payments`, {
    method: 'POST',
  });
}

export function cancelReservation(reservationId) {
  return request(`/reservations/${reservationId}/cancel`, { method: 'POST' });
}
