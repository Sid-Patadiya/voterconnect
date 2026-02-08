import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const createNewsApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.NEWS.CREATE, data);

export const fetchAllNewsApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.NEWS.BASE);

export const fetchSingleNewsApi = async (news: string | number): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.NEWS.BASE.concat(news.toString()));

export const updateNewsApi = async (news: string | number,data : any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.NEWS.BASE.concat(news.toString()),data);

export const deleteNewsApi = async (news: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.NEWS.BASE.concat(news.toString()));

export const changeOrderNewsApi = async (data : any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.NEWS.ORDER, data);