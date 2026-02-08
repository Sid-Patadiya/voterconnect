import { axiosInstance } from "@utils/api";
import { API_ENGPOINTS } from "@utils/constants";
import { AxiosPromise } from "axios";

export const fetchAllPaymentOptionsApi = async (): Promise<AxiosPromise> => await axiosInstance.get(API_ENGPOINTS.PAYMENTS.BASE);

export const createNewPaymentOptionApi = async (data: any): Promise<AxiosPromise> => await axiosInstance.post(API_ENGPOINTS.PAYMENTS.CREATE, data);

export const updatePaymentOptionApi = async (payID: string | number, data : any): Promise<AxiosPromise> => await axiosInstance.put(API_ENGPOINTS.PAYMENTS.BASE.concat(payID.toString()),data);

export const deletePaymentOptionApi = async (payID: string | number): Promise<AxiosPromise> => await axiosInstance.delete(API_ENGPOINTS.PAYMENTS.BASE.concat(payID.toString()));