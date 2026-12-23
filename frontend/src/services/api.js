import axios from "axios";
import { getCachedData, getCacheKey, setCachedData, invalidateCache } from "./apiCache";
import { handleDemoMockRequest } from "./demoMockService";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" ? "" : "http://localhost:8080"),
  withCredentials: true,
  timeout: 60000
});

// Attach JWT token from localStorage to every outgoing request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("nc_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => Promise.reject(error));

// High-speed In-Memory Cache & Demo Mock interceptor for GET requests
const originalGet = api.get;
api.get = async function (url, config = {}) {
  // 1. Check if mock demo session is active on Vercel/production
  if (typeof window !== "undefined" && localStorage.getItem("nc_active_demo_email")) {
    const mockData = handleDemoMockRequest(url, "GET");
    if (mockData !== null) {
      return Promise.resolve({ data: mockData, status: 200, fromCache: true });
    }
  }

  // 2. Check SWR In-Memory cache
  const key = getCacheKey(url, config.params);
  if (!config.skipCache) {
    const cached = getCachedData(key);
    if (cached !== null) {
      return Promise.resolve({ data: cached, status: 200, fromCache: true });
    }
  }

  try {
    const response = await originalGet.call(this, url, config);
    if (response && response.status === 200 && response.data) {
      setCachedData(key, response.data, config.ttl);
    }
    return response;
  } catch (err) {
    // 3. Fallback to mock data if network fails on demo session
    const mockData = handleDemoMockRequest(url, "GET");
    if (mockData !== null) {
      return Promise.resolve({ data: mockData, status: 200, fromCache: true });
    }
    throw err;
  }
};

// Demo Mock interceptor for mutations (POST / PUT / DELETE)
const originalPost = api.post;
api.post = async function (url, data = {}, config = {}) {
  if (typeof window !== "undefined" && localStorage.getItem("nc_active_demo_email")) {
    const mockResult = handleDemoMockRequest(url, "POST", data);
    if (mockResult !== null) {
      return Promise.resolve({ data: mockResult, status: 200 });
    }
  }
  try {
    return await originalPost.call(this, url, data, config);
  } catch (err) {
    if (typeof window !== "undefined" && localStorage.getItem("nc_active_demo_email")) {
      const mockResult = handleDemoMockRequest(url, "POST", data);
      if (mockResult !== null) {
        return Promise.resolve({ data: mockResult, status: 200 });
      }
    }
    throw err;
  }
};

const originalPut = api.put;
api.put = async function (url, data = {}, config = {}) {
  if (typeof window !== "undefined" && localStorage.getItem("nc_active_demo_email")) {
    const mockResult = handleDemoMockRequest(url, "PUT", data);
    if (mockResult !== null) {
      return Promise.resolve({ data: mockResult, status: 200 });
    }
  }
  try {
    return await originalPut.call(this, url, data, config);
  } catch (err) {
    if (typeof window !== "undefined" && localStorage.getItem("nc_active_demo_email")) {
      const mockResult = handleDemoMockRequest(url, "PUT", data);
      if (mockResult !== null) {
        return Promise.resolve({ data: mockResult, status: 200 });
      }
    }
    throw err;
  }
};

const originalDelete = api.delete;
api.delete = async function (url, config = {}) {
  if (typeof window !== "undefined" && localStorage.getItem("nc_active_demo_email")) {
    const mockResult = handleDemoMockRequest(url, "DELETE");
    if (mockResult !== null) {
      return Promise.resolve({ data: mockResult, status: 200 });
    }
  }
  try {
    return await originalDelete.call(this, url, config);
  } catch (err) {
    if (typeof window !== "undefined" && localStorage.getItem("nc_active_demo_email")) {
      const mockResult = handleDemoMockRequest(url, "DELETE");
      if (mockResult !== null) {
        return Promise.resolve({ data: mockResult, status: 200 });
      }
    }
    throw err;
  }
};

// Handle token saving and cache invalidation on mutations (POST/PUT/DELETE)
api.interceptors.response.use(
  (response) => {
    // If backend returns accessToken, persist it in localStorage
    if (response.data && response.data.accessToken && typeof window !== "undefined") {
      localStorage.setItem("nc_token", response.data.accessToken);
    }

    const method = response.config?.method?.toUpperCase();
    if (["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
      const url = response.config.url || "";
      if (url.includes("/auth")) {
        invalidateCache("/api/me");
      } else if (url.includes("/sevrage-plan")) {
        invalidateCache("/api/sevrage-plan");
      } else if (url.includes("/daily-reports")) {
        invalidateCache("/api/daily-reports");
      } else if (url.includes("/tests")) {
        invalidateCache("/api/tests");
      } else if (url.includes("/doctors")) {
        invalidateCache("/api/doctors");
      } else if (url.includes("/notifications")) {
        invalidateCache("/api/notifications");
      }
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("nc_token");
    }
    return Promise.reject(error);
  }
);

export default api;
