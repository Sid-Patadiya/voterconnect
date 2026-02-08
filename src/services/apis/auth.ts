import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const loginApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.LOGIN, data);

export const signUpApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.SIGN_UP, data);

export const fetchSocialLinksApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.AUTH.SOCIAL);

export const fetchProfileApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.AUTH.PROFILE);

export const updateProfileApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.PROFILE, data);

export const changePasswordApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.CHANGE_PASSWORD, data);

export const forgetPasswordApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.FORGET_PASSWORD, data);

export const fetchJRDSDetails = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.AUTH.JERROD_DETAILS);

export const updateJRDSDetails = async (data: any): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.AUTH.JERROD_DETAILS,data);

export const applyRoleChange = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.REQUEST_FOR_EDITOR,data);

export const deleteAccount = async (): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.AUTH.PROFILE);

export const verifyRoleChangeRequest = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.VERIFY_REQUEST,data);

export const requestMobileNumberVerification = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.AUTH.VERIFY_MOBILE,data);