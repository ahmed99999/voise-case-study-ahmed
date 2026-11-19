import axios, { type AxiosRequestConfig } from 'axios';

const transcriptionAxiosInstance = axios.create();

export async function transcriptionOrvalMutator<T>(config: AxiosRequestConfig): Promise<T> {
    const { data } = await transcriptionAxiosInstance.request<T>(config);
    return data;
}
