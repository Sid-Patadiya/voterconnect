import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const getAllUsersApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.USERS.GET_USERS);

export const changeUserRoleApi = async (uesrID : string | number, data:any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.USERS.GET_USERS.concat(`/${uesrID}`),data);

export const deleteUserApi = async (uesrID : string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.USERS.GET_USERS.concat(`/${uesrID}`));