const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export function getImageUrl(imagePath) {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('blob:')) {
    return imagePath;
  }
  return `${API_BASE_URL}${imagePath}`;
}

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || 'Something went wrong.');
    error.errors = payload.errors || null;
    error.status = response.status;
    throw error;
  }
  return payload;
}

export async function fetchHotelsApi({ title = '', minPrice = '', maxPrice = '', limit = 5, offset = 0 } = {}) {
  const params = new URLSearchParams();
  if (title.trim()) params.set('title', title.trim());
  if (minPrice !== '' && minPrice !== null) params.set('minPrice', String(minPrice));
  if (maxPrice !== '' && maxPrice !== null) params.set('maxPrice', String(maxPrice));
  params.set('limit', String(limit));
  params.set('offset', String(offset));

  const response = await fetch(`${API_BASE_URL}/api/hotels?${params.toString()}`);
  return parseResponse(response);
}

export async function fetchHotelByIdApi(id) {
  const response = await fetch(`${API_BASE_URL}/api/hotels/${id}`);
  return parseResponse(response);
}

export async function createHotelApi(formData) {
  const response = await fetch(`${API_BASE_URL}/api/hotels`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(response);
}

export async function updateHotelApi(id, formData) {
  const response = await fetch(`${API_BASE_URL}/api/hotels/${id}`, {
    method: 'PUT',
    body: formData,
  });
  return parseResponse(response);
}

export async function deleteHotelApi(id, deleteImage = true) {
  const response = await fetch(`${API_BASE_URL}/api/hotels/${id}?deleteImage=${deleteImage}`, {
    method: 'DELETE',
  });
  return parseResponse(response);
}
