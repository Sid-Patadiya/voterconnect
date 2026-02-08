import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const createEventApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.EVENT.CREATE, data);

export const fetchAllEventsApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.EVENT.BASE);

export const fetchSingleEventsApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.EVENT.BASE.concat(event.toString()));

export const updateEventApi = async (event: string | number, data : any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.EVENT.BASE.concat(event.toString()),data);

export const deleteEventApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.EVENT.BASE.concat(event.toString()));

export const createPinnedEventApi = async (event: number | string): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.EVENT.PIN_EVENT.concat(event.toString()));

export const fetchAllPinnedEventsApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.EVENT.PIN_EVENT);

export const deletePinnedEventApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.EVENT.PIN_EVENT.concat(event.toString()));