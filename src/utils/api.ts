import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import {BASE_URL, TOKEN} from './constants';
import { AsyncStorageGetItem } from '@services/async';

function attachInterceptors(axiosInstance: AxiosInstance): AxiosInstance {
  axiosInstance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      const token: null | string = await AsyncStorageGetItem(TOKEN);

      console.log("[token]:",token);

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

      if (config.data instanceof FormData) {
        config.headers['Content-Type'] = 'multipart/form-data';
      } else {
        config.headers['Content-Type'] = 'application/json';
      }
      return config;
    },
  );

  axiosInstance.interceptors.response.use(
    function (response) {
      return response;
    },
    function (error) {
      return Promise.reject(error);
    },
  );

  return axiosInstance;
}

export const axiosInstance : AxiosInstance = attachInterceptors(axios.create({
  baseURL: BASE_URL,
  headers : {
    "Content-Type": "application/json",
    "Accept": "*/*"
  }
}));

// headers : {
//     "Content-Type": "multipart/form-data;",
// ```"Content-Type": "application/json"
//     "Accept": "application/json"
// },
