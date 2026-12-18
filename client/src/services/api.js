import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000
});

export async function fetchSports() {
  const { data } = await api.get('/sports');
  return data.data;
}

export async function fetchDesignsBySport(sportSlug, kitType = 'outfield') {
  const params = kitType === 'goalkeeper' ? { kitType: 'goalkeeper' } : {};
  const { data } = await api.get(`/designs/sport/${sportSlug}`, { params });
  return data;
}

export async function fetchDesignById(id) {
  const { data } = await api.get(`/designs/${id}`);
  return data.data;
}

export async function uploadBadgeFile(file, spot = 'leftChest') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('spot', spot);
  const { data } = await api.post('/uploads/badge', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data.data;
}

export async function uploadSponsorFile(file, spot) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('spot', spot);
  const { data } = await api.post('/uploads/sponsor', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data.data;
}

export async function submitEnquiry(payload) {
  const { data } = await api.post('/enquiries', payload);
  return data;
}

export async function fetchEnquiryById(id) {
  const { data } = await api.get(`/enquiries/${id}`);
  return data.data;
}

export default api;
