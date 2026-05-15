export const BASE_URL = 'https://apis.madosx.co.in';
export const SITE_ID = 792;
export const ADMIN_URL = 'https://admin.growthavenues.in';

export const Endpoints = {
  // Auth
  LOGIN: '/Api/Account/ClientLogin',
  FORGOT_PASSWORD: '/Api/Account/ForgotPassword',
  RESET_PASSWORD: '/Api/Account/ResetPassword',
  CHANGE_PASSWORD: '/Api/Account/ChangePassword',

  // OTP
  SEND_EMAIL_OTP: '/Api/Account/SendEmailOTP',
  VERIFY_EMAIL_OTP: '/Api/Account/VerifyEmailOTP',
  SEND_MOBILE_OTP: '/Api/Account/SendMobileOTP',
  VERIFY_MOBILE_OTP: '/Api/Account/VerifyMobileOTP',

  // Signup / KYC
  SIGNUP_REGISTER: '/Api/Client/Register',
  SIGNUP_VERIFY_EMAIL: '/Api/Client/VerifyEmail',
  SIGNUP_PAN: '/Api/Client/SavePanDetails',
  SIGNUP_ADDRESS: '/Api/Client/SaveAddressDetails',
  SIGNUP_BANK: '/Api/Client/SaveBankDetails',
  SIGNUP_FATCA: '/Api/Client/SaveFatcaDetails',
  SIGNUP_NOMINEE: '/Api/Client/SaveNomineeDetails',
  SIGNUP_SIGNATURE: '/Api/Client/SaveSignature',

  // Dashboard / Portfolio
  DASHBOARD: '/Api/Client/Dashboard',
  HOLDINGS: '/Api/Client/Holdings',
  ORDERS: '/Api/Client/Orders',
  INVESTMENT_DETAIL: '/Api/Client/InvestmentDetail',

  // Mutual Funds
  ALL_FUNDS: '/Api/Client/MutualFundList',
  FUND_DETAIL: '/Api/Client/MutualFundDetail',
  WATCHLIST_GET: '/Api/Client/Watchlist',
  WATCHLIST_ADD: '/Api/Client/AddToWatchlist',
  WATCHLIST_REMOVE: '/Api/Client/RemoveFromWatchlist',

  // SIPs
  SIP_LIST: '/Api/Client/SIPList',
  SIP_DETAIL: '/Api/Client/SIPDetail',
  SIP_CANCEL: '/Api/Client/CancelSIP',
  SIP_STEP_UP: '/Api/Client/StepUpSIP',
  SIP_CANCELLED_LIST: '/Api/Client/CancelledSIPList',

  // Transactions
  INVEST_ONETIME: '/Api/Client/PlaceOneTimeOrder',
  INVEST_SIP: '/Api/Client/PlaceSIPOrder',
  REDEEM: '/Api/Client/PlaceRedeemOrder',

  // Profile
  PROFILE: '/Api/Client/Profile',
  PERSONAL_INFO: '/Api/Client/PersonalInfo',
  CONTACT_INFO: '/Api/Client/ContactInfo',
  INVESTMENT_ACCOUNT: '/Api/Client/InvestmentAccount',
  RM_DETAILS: '/Api/Client/RMDetails',
  SET_PIN: '/Api/Client/SetMPin',
  CHANGE_LANGUAGE: '/Api/Client/ChangeLanguage',

  // Profile — confirmed GET endpoints (require clientId query param)
  GET_CLIENT_PROFILE_INFO: '/Api/Client/GetClientProfileInfo',
  GET_CLIENT_TRADING_DETAIL: '/Api/Client/GetClientTradingDetailForProfile',
  GET_CLIENT_APP: '/Api/Client/GetClientAppByclientId',
  UPDATE_CLIENT_EXECUTE_TYPE: '/Api/client/UpdateClientExecuteTypeInClient',

  // Dashboard — confirmed GET endpoints
  CLIENT_SECURITIES: '/Api/Dashboard/ClientSecuritiesWeb',
  GET_ASSET_ALLOCATION: '/Api/AssetAllocation/GetAssetAllocation',
  GET_BENCHMARKS: '/Api/BenchMark/GetBenchMarks',

  // Lookup
  GET_STATE_CODES: '/Api/Client/GETStateCode',
  GET_MENU_FEATURE_MAPPING: '/Api/Site/GetMenuFeatureMapping',

  // Documents
  DOCUMENTS_LIST: '/Api/Client/DocumentList',
  DOCUMENT_DELETE: '/Api/Client/DeleteDocument',

  // Risk Profile / Survey
  RISK_PROFILE_BY_CLIENT: '/Api/Survey/GetRiskProfileByClient',
  RISK_PROFILE_RISK_LIST: '/Api/Survey/GetRiskList',

  // Survey — questions and submit
  SURVEY_LIST: '/Api/Survey/List',
  SURVEY_QUESTIONS: '/Api/Survey/GetSurveyQuestionList',
  SURVEY_SUBMIT: '/Api/Survey/InsertRiskProfile',

  // Reports
  REPORT_HOLDINGS: '/Api/Client/HoldingsReport',
  REPORT_CLIENT_STATEMENT: '/Api/Client/ClientStatement',
  REPORT_CAPITAL_GAINS: '/Api/Client/CapitalGainsReport',

  // Mandates
  MANDATE_LIST: '/Api/bank/MandateList',
  MANDATE_BROKER_LINKS: '/Api/Client/BrokerMandateLinksByClient',
  MANDATE_BANKS: '/Api/bank/GetBankBySiteIdClientIdTradeId',
  MANDATE_USER_CREDENTIALS: '/Api/OnBoarding/UserCredentials',
  MANDATE_CHECK_SITE: '/Api/Site/CheckSiteExistBySiteId',
  MANDATE_CHANNEL_TYPES: '/Api/NSE/GetEmandateChannelTypeNSE',
  MANDATE_ADD: '/Api/BSE/CreateMandate',
  MANDATE_REFRESH: '/Api/BSE/UpdateMandateStatus',
};
