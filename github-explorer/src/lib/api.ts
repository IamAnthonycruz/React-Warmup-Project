import axios from 'axios'

// Shared axios instance. On Day 2 we'll add an interceptor here for the
// GitHub token, which raises the rate limit from 60/hr to 5000/hr.
export const api = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github+json',
  },
})
