import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const fetchQNACategories = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.CATEGORY.BASE);

export const createNewCategoryApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.CATEGORY.CREATE, data);

export const getCategoryByID = async (catID : string): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.CATEGORY.BASE.concat(catID));

export const updateCategoryByID = async (catID : string, data: any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.CATEGORY.BASE.concat(catID),data);

export const deleteCategoryByID = async (catID : string): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.CATEGORY.BASE.concat(catID));