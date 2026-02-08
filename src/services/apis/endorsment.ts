import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const createEndorsementApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.ENDORSEMENT.CREATE, data);

export const fetchAllEndorsementsApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.ENDORSEMENT.BASE);

export const fetchSingleEndorsementsApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.ENDORSEMENT.BASE.concat(event.toString()));

export const updateEndorsementApi = async (event: string | number, data : any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.ENDORSEMENT.BASE.concat(event.toString()),data);

export const deleteEndorsementApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.ENDORSEMENT.BASE.concat(event.toString()));

export const fetchUploadedImagesApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.IMAGES.BASE);

export const uploadImageOnDB = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.IMAGES.UPLOAD_IMAGE,data);