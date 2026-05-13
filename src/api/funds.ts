import api from './axiosInstance';
import { Endpoints } from '../../constants/Endpoints';

export const getAllFundsApi = (params?: {
  pageIndex?: number;
  searchText?: string;
  sort?: string;
  category?: string;
}) => api.post(Endpoints.ALL_FUNDS, { ...params });

export const getFundDetailApi = (schemeCode: string) =>
  api.post(Endpoints.FUND_DETAIL, { schemeCode });

export const getWatchlistApi = () => api.post(Endpoints.WATCHLIST_GET, {});

export const addToWatchlistApi = (schemeCode: string) =>
  api.post(Endpoints.WATCHLIST_ADD, { schemeCode });

export const removeFromWatchlistApi = (schemeCode: string) =>
  api.post(Endpoints.WATCHLIST_REMOVE, { schemeCode });
