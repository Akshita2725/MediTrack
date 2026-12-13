const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://jsonplaceholder.typicode.com';

export async function fetchClinicMetadata() {
  const response = await fetch(`${API_BASE_URL}/users?_limit=5`);
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}
