
import API from './jobApi';

// Get all follow-ups
export const getFollowUps = (params = {}) =>
  API.get('/followups', { params });

// Get a single follow-up
export const getFollowUp = (id) =>
  API.get(`/followups/${id}`);

// Create a follow-up
export const createFollowUp = (data) =>
  API.post('/followups', data);

// Update a follow-up
export const updateFollowUp = (id, data) =>
  API.put(`/followups/${id}`, data);

// Delete a follow-up
export const deleteFollowUp = (id) =>
  API.delete(`/followups/${id}`);
