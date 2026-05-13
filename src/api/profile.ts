import api from './axiosInstance';
import { BASE_URL, Endpoints, SITE_ID } from '../../constants/Endpoints';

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
// Risk Profile history for a client
export const getRiskProfileListApi = (clientId: string) =>
  api.get(Endpoints.RISK_PROFILE_BY_CLIENT, {
    params: {
      clientId,
      searchTex: '',
      sortDirection: 'desc',
      sortColumn: 'CreatedAt',
      pageIndex: 0,
      pageSize: 25,
    },
  });

// Risk Profile categories
export const getRiskListApi = () =>
  api.get(Endpoints.RISK_PROFILE_RISK_LIST);

export const getAuthTokenApi = (userName: string, loginType = 'client') =>
  api.get('/Api/Account/GetAuthtoken', {
    params: {
      userName,
      loginType,
    },
  });

// Risk Profile detail from the client's profile history
export const getRiskProfileDetailApi = (id: string, clientId: string) =>
  getRiskProfileListApi(clientId).then((res) => {
    const items = Array.isArray(res.data?.Items)
      ? res.data.Items
      : Array.isArray(res.data?.Data?.Items)
        ? res.data.Data.Items
        : Array.isArray(res.data?.Model)
          ? res.data.Model
          : Array.isArray(res.data?.Data?.Model)
            ? res.data.Data.Model
            : [];
    const match = items.find((item: any) => String(item.ID ?? item.Id) === String(id));
    return { ...res, data: match ?? items[0] ?? res.data };
  });

export const getRiskProfileAnswerDetailApi = async (id: string, clientId: string) => {
  const detailParams = {
    riskProfileid: id,
    riskProfileId: id,
    RiskProfileID: id,
    RiskProfileId: id,
    id,
    ID: id,
    clientId,
    ClientId: clientId,
    SiteId: SITE_ID,
  };
  const candidates = [
    { url: '/Api/Survey/GetRiskProfileDetail', params: detailParams },
    { url: '/Api/Survey/GetRiskProfileDetails', params: detailParams },
    { url: '/Api/Survey/GetRiskProfileById', params: detailParams },
    { url: '/Api/Survey/GetRiskProfileByRiskProfileID', params: detailParams },
    { url: '/Api/Survey/GetRiskProfileQuestionAnswer', params: detailParams },
    { url: '/Api/Survey/GetRiskProfileQuestionAnswers', params: detailParams },
    { url: '/Api/Survey/GetRiskProfile', params: detailParams },
  ];

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      return await api.get(candidate.url, { params: candidate.params });
    } catch (err: any) {
      lastError = err;
      const status = err?.response?.status;
      if (status === 401 || status === 403) break;
    }
  }
  throw lastError;
};

// Survey — list of available surveys
export const getSurveyListApi = () =>
  api.get(Endpoints.SURVEY_LIST, { params: { SiteID: SITE_ID } });

// Survey — get questions for a survey
export const getSurveyQuestionsApi = (surveyId: number | string) =>
  api.get(Endpoints.SURVEY_QUESTIONS, { params: { surveyId, SiteId: SITE_ID } });

// Survey — submit answers and tag a risk profile
const toApiNumber = (value: string | number | undefined, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const riskIdFromName = (riskName: string) => {
  const normalized = riskName.trim().toLowerCase();
  if (normalized === 'conservative') return 1;
  if (normalized === 'moderately conservative') return 2;
  if (normalized === 'balanced') return 3;
  if (normalized === 'moderately balanced') return 4;
  if (normalized === 'aggressive') return 5;
  return 0;
};

const requestGuid = () => {
  const template = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';
  return template.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
};

export const submitRiskProfileApi = (data: {
  clientId: string;
  siteMemberId?: string;
  userName?: string;
  surveyId: number;
  riskName: string;
  totalScore: number;
  answers: { questionId: number; optionId: number; score?: number }[];
}) => {
  const clientId = toApiNumber(data.clientId);
  const siteMemberId = toApiNumber(data.siteMemberId || data.clientId, clientId);
  const surveyId = toApiNumber(data.surveyId);
  const totalScore = toApiNumber(data.totalScore);
  const answers = data.answers.map((answer) => ({
    QuestionId: toApiNumber(answer.questionId),
    AnswerId: toApiNumber(answer.optionId),
  }));
  const now = new Date();
  const expiry = new Date(now);
  expiry.setFullYear(expiry.getFullYear() + 1);

  const documentedPayload = {
    ClientId: clientId,
    SiteId: SITE_ID,
    SiteMemberId: siteMemberId,
    SurveyId: surveyId,
    RiskName: data.riskName,
    TotalScore: totalScore,
    Answers: answers,
  };

  const schemaPayload = {
    clientId,
    SiteId: SITE_ID,
    SurveyId: surveyId,
    RiskID: riskIdFromName(data.riskName),
    RiskName: data.riskName,
    EvaluationDate: now.toISOString(),
    ExpiryDate: expiry.toISOString(),
    IsUploaded: false,
    RiskScore: totalScore,
    AddDate: now.toISOString(),
    AddUser: siteMemberId,
    RiskProfileDetails: answers.map((answer) => ({
      RiskProfileid: null,
      QuestionId: answer.QuestionId,
      AddDate: now.toISOString(),
      AddUser: String(siteMemberId),
      AnswerId: answer.AnswerId,
    })),
    Status: 0,
  };

  const traceHeaders = {
    'x-request-guid': requestGuid(),
    'x-session-guid': requestGuid(),
  };
  const submitConfig = {
    params: { retriggerMail: true },
    headers: traceHeaders,
  };

  console.log('[SURVEY SUBMIT PAYLOAD]', JSON.stringify(documentedPayload, null, 2));

  return api.post(Endpoints.SURVEY_SUBMIT, documentedPayload, submitConfig).catch((err) => {
    console.log('[SURVEY SUBMIT RETRY]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
    return api.post(Endpoints.SURVEY_SUBMIT, schemaPayload, submitConfig).catch(async (retryErr) => {
      const status = retryErr?.response?.status;
      if (status !== 401 || !data.userName) throw retryErr;

      const tokenRes = await getAuthTokenApi(data.userName);
      const tokenData = tokenRes.data;
      const token =
        typeof tokenData === 'string'
          ? tokenData
          : tokenData?.access_token ??
            tokenData?.AccessToken ??
            tokenData?.AuthTokenDetails?.access_token ??
            tokenData?.token ??
            tokenData?.Token ??
            '';

      const bearerToken = String(token).replace(/^Bearer\s+/i, '').replace(/^"|"$/g, '');
      if (!bearerToken) throw retryErr;

      return api.post(`${BASE_URL}${Endpoints.SURVEY_SUBMIT}`, documentedPayload, {
        ...submitConfig,
        baseURL: '',
        headers: {
          ...traceHeaders,
          Authorization: `Bearer ${bearerToken}`,
        },
      });
    });
  });
};

export const retriggerRiskProfileEmailApi = (
  riskProfileId: string,
  clientId: string,
  riskName: string,
  siteMemberId?: string
) =>
  api.post(
    Endpoints.SURVEY_SUBMIT,
    {
      ClientId: Number(clientId),
      SiteId: SITE_ID,
      SiteMemberId: Number(siteMemberId || clientId),
      RiskName: riskName,
      RiskProfileId: Number(riskProfileId),
      ID: Number(riskProfileId),
      TotalScore: 0,
      Answers: [],
    },
    { params: { retriggerMail: true } },
  );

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
