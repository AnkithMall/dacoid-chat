import axios from 'axios';
import { useAuth } from '@/components/AuthProvider';

const axiosInstance = axios.create({
    baseURL: `${import.meta.env.VITE_BASE_URL_BACKEND_SERVER}/api`,
    withCredentials: true,
});

// Create a function to get the current auth token
let getAuthToken = () => null;

// Function to set the token getter
export const setAuthTokenGetter = (tokenGetter) => {
    getAuthToken = tokenGetter;
};

// Add a request interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const token = getAuthToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axiosInstance;