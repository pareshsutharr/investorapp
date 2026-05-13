import api from './axiosInstance';
import { Endpoints } from '../../constants/Endpoints';

export const getSIPListApi = () => api.post(Endpoints.SIP_LIST, {});

export const getSIPDetailApi = (sipId: string) =>
  api.post(Endpoints.SIP_DETAIL, { sipId });

export const cancelSIPApi = (data: { sipId: string; reason: string }) =>
  api.post(Endpoints.SIP_CANCEL, data);

export const stepUpSIPApi = (data: {
  sipId: string;
  increaseAmount: number;
  frequency: '6M' | '1Y';
}) => api.post(Endpoints.SIP_STEP_UP, data);

export const getCancelledSIPsApi = () => api.post(Endpoints.SIP_CANCELLED_LIST, {});
