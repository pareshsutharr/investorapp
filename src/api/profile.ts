import api from './axiosInstance';
import { Endpoints, SITE_ID } from '../../constants/Endpoints';

export const getProfileApi = () => api.post(Endpoints.PROFILE, {});

// Confirmed GET endpoints from API docs — require clientId + SiteId
export const getClientProfileInfoApi = (clientId: string) =>
  api.get(Endpoints.GET_CLIENT_PROFILE_INFO, { params: { clientId, SiteId: SITE_ID } });

export const getClientTradingDetailApi = (clientId: string) =>
  api.get(Endpoints.GET_CLIENT_TRADING_DETAIL, { params: { clientId, SiteId: SITE_ID } });

// Fallback simple GET endpoints (no clientId needed — server uses Bearer token)
export const getPersonalInfoApi = () => api.get(Endpoints.PERSONAL_INFO);
export const getContactInfoApi = () => api.get(Endpoints.CONTACT_INFO);
export const getInvestmentAccountApi = () => api.get(Endpoints.INVESTMENT_ACCOUNT);
export const getRMDetailsApi = () => api.get(Endpoints.RM_DETAILS);
// Risk Profile — list and detail for a specific client
export const getRiskProfileListApi = (clientId: string) =>
  api.get(Endpoints.RISK_PROFILE_LIST, { params: { clientId, SiteId: SITE_ID } });

export const getRiskProfileDetailApi = (id: string, clientId: string) =>
  api.get(Endpoints.RISK_PROFILE_DETAIL, { params: { id, clientId, SiteId: SITE_ID } });

// Survey — fetch templates, questions, and submit
export const getSurveyListApi = () =>
  api.get(Endpoints.SURVEY_LIST, { params: { SiteId: SITE_ID } });

export const getSurveyQuestionsApi = (surveyId: number | string) =>
  api.get(Endpoints.SURVEY_QUESTIONS, { params: { surveyId, SiteId: SITE_ID } });

export const submitSurveyApi = (data: {
  clientId: string;
  surveyId: number;
  answers: { questionId: number; optionId: number; score?: number }[];
}) => api.post(Endpoints.SURVEY_SUBMIT, { ...data, SiteId: SITE_ID });

export const changeLanguageApi = (language: string) =>
  api.post(Endpoints.CHANGE_LANGUAGE, { language });

export const getDocumentsApi = () => api.post(Endpoints.DOCUMENTS_LIST, {});

export const deleteDocumentApi = (documentId: string) =>
  api.post(Endpoints.DOCUMENT_DELETE, { documentId });

export const getMandateListApi = () => api.post(Endpoints.MANDATE_LIST, {});

export const addMandateApi = (data: {
  mandateType: string;
  bank: string;
  amount: number;
  startDate: string;
  untilCancelled: boolean;
  channelType?: string;
}) => api.post(Endpoints.MANDATE_ADD, data);

export const refreshMandateStatusApi = (mandateId: string) =>
  api.post(Endpoints.MANDATE_REFRESH, { mandateId });

export const getReportsApi = (type: 'holdings' | 'clientStatement' | 'capitalGains', params?: object) => {
  const endpointMap = {
    holdings: Endpoints.REPORT_HOLDINGS,
    clientStatement: Endpoints.REPORT_CLIENT_STATEMENT,
    capitalGains: Endpoints.REPORT_CAPITAL_GAINS,
  };
  return api.post(endpointMap[type], { ...params });
};
