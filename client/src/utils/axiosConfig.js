import axios from "axios";

/* ================= CREATE INSTANCE ================= */
const axiosInstance = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

/* ================= REQUEST INTERCEPTOR ================= */
axiosInstance.interceptors.request.use(
  (config) => {

    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    /* ⭐ FormData fix */
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ================= RESPONSE INTERCEPTOR ================= */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {

    const status = error.response?.status;
    const message = error.response?.data?.message || "";

    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    /* ================= 403 HANDLE (🔥 IMPORTANT) ================= */
   if (status === 403) {

  const type = error.response?.data?.type;

  // 🔥 ONLY block account वाले case में redirect
  if (type === "ACCOUNT_BLOCKED") {

    const message = error.response?.data?.message;

    localStorage.setItem("accountError", message);
    localStorage.setItem("accountErrorType", type);

    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");

    window.location.href = "/";
  }

  // ❗ बाकी 403 errors → redirect नहीं
}

    /* ================= 401 HANDLE ================= */
    if (status === 401 && token) {

  if (message === "Not authorized") {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");

    window.location.href = "/";
  }
}

    return Promise.reject(error);
  }
);

  
export default axiosInstance;