
import API from './jobApi';

export const getJobActivities = (jobId) =>
  API.get(`/activities/${jobId}`);
