import api from './axiosInstance';
import { Endpoints, SITE_ID } from '../../constants/Endpoints';

export const getDashboardApi = () => api.post(Endpoints.DASHBOARD, {});

// Confirmed GET — clientId as query param
export const getClientSecuritiesApi = (clientId: string) =>
  api.get(Endpoints.CLIENT_SECURITIES, { params: { clientId } });

export const getAssetAllocationApi = () =>
  api.get(Endpoints.GET_ASSET_ALLOCATION, { params: { siteId: SITE_ID } });

export const getBenchmarksApi = () => api.get(Endpoints.GET_BENCHMARKS);

export const getHoldingsApi = () => api.post(Endpoints.HOLDINGS, {});

export const getOrdersApi = (params?: { pageIndex?: number }) =>
  api.post(Endpoints.ORDERS, { ...params });

export const getInvestmentDetailApi = (folioNo: string) =>
  api.post(Endpoints.INVESTMENT_DETAIL, { folioNo });

export const placeOneTimeOrderApi = (data: { schemeCode: string; amount: number }) =>
  api.post(Endpoints.INVEST_ONETIME, data);

export const placeSIPOrderApi = (data: {
  schemeCode: string;
  amount: number;
  sipDay: number;
  frequency?: string;
}) => api.post(Endpoints.INVEST_SIP, data);

export const placeRedeemOrderApi = (data: {
  folioNo: string;
  amount?: number;
  redeemAll?: boolean;
}) => api.post(Endpoints.REDEEM, data);
