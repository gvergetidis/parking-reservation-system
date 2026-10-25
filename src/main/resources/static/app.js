const responseBox = document.querySelector('#response');
const tokenStatus = document.querySelector('#token-status');

function showTokenStatus() {
    tokenStatus.textContent = localStorage.getItem('token')
        ? 'Token saved. Protected requests will use it.'
        : 'No token saved. Sign in first for protected requests.';
}

async function request(url, options = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
        const result = await fetch(url, { ...options, headers });
        const text = await result.text();
        let body;
        try { body = JSON.parse(text); } catch { body = text; }
        responseBox.textContent = `${result.status} ${result.statusText}\n\n${JSON.stringify(body, null, 2)}`;
        if (!result.ok) throw new Error(`${result.status}: ${text}`);
        return body;
    } catch (error) {
        responseBox.textContent = `Request failed.\n\n${error.message}`;
    }
}

function formData(form) {
    return Object.fromEntries(new FormData(form));
}

document.querySelector('#signup-form').onsubmit = (event) => {
    event.preventDefault();
    request('/api/auth/signup', { method: 'POST', body: JSON.stringify(formData(event.target)) });
};

document.querySelector('#signin-form').onsubmit = async (event) => {
    event.preventDefault();
    const token = await request('/api/auth/signin', { method: 'POST', body: JSON.stringify(formData(event.target)) });
    if (typeof token === 'string') localStorage.setItem('token', token);
    showTokenStatus();
};

document.querySelector('#logout').onclick = () => {
    localStorage.removeItem('token');
    showTokenStatus();
};

document.querySelector('#get-facilities').onclick = () => request('/ParkingFacility');

document.querySelector('#facility-form').onsubmit = (event) => {
    event.preventDefault();
    const values = formData(event.target);
    const parkingSpots = values.parkingSpotName ? [{ name: values.parkingSpotName }] : [];
    delete values.parkingSpotName;
    values.areaId = Number(values.areaId);
    request('/ParkingFacility', { method: 'POST', body: JSON.stringify({ ...values, parkingSpots }) });
};

document.querySelector('#vehicle-form').onsubmit = (event) => {
    event.preventDefault();
    request('/vehicles', { method: 'POST', body: JSON.stringify(formData(event.target)) });
};

document.querySelector('#reservation-form').onsubmit = (event) => {
    event.preventDefault();
    const values = formData(event.target);
    values.vehicle_id = Number(values.vehicle_id);
    values.parkingSpot_id = Number(values.parkingSpot_id);
    request('/reservations', { method: 'POST', body: JSON.stringify(values) });
};

showTokenStatus();
