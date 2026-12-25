
import API from './jobApi';

export const getInterviews = (params = {}) =>
  API.get('/interviews', { params });

export const getInterview = (id) =>
  API.get(`/interviews/${id}`);

export const createInterview = (data) =>
  API.post('/interviews', data);

export const updateInterview = (id, data) =>
  API.put(`/interviews/${id}`, data);

export const deleteInterview = (id) =>
  API.delete(`/interviews/${id}`);
