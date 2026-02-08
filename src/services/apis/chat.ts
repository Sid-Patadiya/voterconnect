import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const createQNAApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.QUESTION.CREATE, data);

export const fetchAllQuestionApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.QUESTION.BASE,data);

export const updateQuestiontApi = async (event: string | number, data : any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.QUESTION.BASE.concat(event.toString()),data);

export const deleteQuestionApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.QUESTION.BASE.concat(event.toString()));

export const fetchQNACategories = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.CATEGORY.BASE);


export const createAnswerApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.ANSWER.CREATE, data);

export const fetchAllAnswerApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.ANSWER.BASE, data);

export const updateAnswerApi = async (event: string | number, data : any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.ANSWER.BASE.concat(event.toString()),data);

export const deleteAnswerApi = async (event: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.ANSWER.BASE.concat(event.toString()));