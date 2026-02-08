import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const createStanceApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.STANCE.CREATE, data);

export const fetchAllStancesApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.STANCE.BASE);

export const fetchSingleStancesApi = async (stance: string | number): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.STANCE.BASE.concat(stance.toString()));

export const updateStanceApi = async (stance: string | number, data: any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.STANCE.BASE.concat(stance.toString()),data);

export const deleteStanceApi = async (stance: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.STANCE.BASE.concat(stance.toString()));

export const changeOrderStanceApi = async (data : any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.STANCE.ORDER, data);