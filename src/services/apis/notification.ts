import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const createNotificationApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.NOTIFICATION.CREATE, data);

export const fetchAllNotificationApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.NOTIFICATION.BASE);

export const fetchSingleNotificationApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.NOTIFICATION.BASE.concat(event.toString()));

export const updateNotificationApi = async (event: string | number, data : any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.NOTIFICATION.BASE.concat(event.toString()),data);

export const deleteNotificationApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.NOTIFICATION.BASE.concat(event.toString()));