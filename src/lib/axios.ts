import axios from 'axios';

/** Must match `.env`: e.g. `http://localhost:8000/api/v1/` */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1/';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  // Fail fast instead of hanging on a cold serverless function.
  timeout: 30000,
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
};

async function refreshAccessToken(): Promise<string> {
  try {
    const refresh = localStorage.getItem('refresh');
    if (!refresh) throw new Error('No refresh token available');

    const response = await axios.post<{ access: string }>(
      `${API_BASE_URL}users/token/refresh/`,
      { refresh }
    );

    const { access } = response.data;
    localStorage.setItem('access', access);
    return access;
  } catch (error) {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    window.location.href = '/auth/login';
    throw error;
  }
}

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Transient network / timeout errors (no response received): retry once
    // with a short backoff. Covers Vercel cold-starts and dropped connections.
    const isTransient =
      !error.response &&
      (error.code === 'ECONNABORTED' ||
        error.code === 'ERR_NETWORK' ||
        error.message === 'Network Error');
    if (isTransient && originalRequest && !originalRequest._netRetry) {
      originalRequest._netRetry = true;
      await sleep(800);
      return axiosInstance(originalRequest);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
