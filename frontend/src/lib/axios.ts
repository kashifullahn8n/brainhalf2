import axios from 'axios';
import { API_URL } from '../config';

const instance = axios.create({
  baseURL: API_URL,
});

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token quietly. Let AuthContext/React handle state & navigation.
      localStorage.removeItem('token');
      delete instance.defaults.headers.common['Authorization'];
    }
    return Promise.reject(error);
  }
);

export default instance;
