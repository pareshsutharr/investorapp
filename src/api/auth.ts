import api from './axiosInstance';
import { Endpoints, SITE_ID } from '../../constants/Endpoints';

type LoginPayload = {
  username?: string;
  userId?: string;
  password: string;
  loginType?: string;
};

const loginBody = (data: LoginPayload) => ({
  username: data.username || data.userId || '',
  password: data.password,
  SiteId: String(SITE_ID),
  siteId: SITE_ID,
  logintype: data.loginType === 'mpin' ? 'mpin' : 'client',
  IsLoginFromApp: true,
  OTP: '',
  member: '',
  remember_me: false,
  siteName: '',
});

function isUsableLoginResponse(data: any) {
  return !!(
    data?.AuthTokenDetails?.access_token ||
    data?.access_token ||
    data?.token ||
    data?.Token
  );
}

export const loginApi = async (data: LoginPayload) => {
  const body = loginBody(data);

  try {
    const standardRes = await api.post('/api/Account/Login', body);
    if (isUsableLoginResponse(standardRes.data)) return standardRes;
  } catch (err) {
    console.log('[STANDARD LOGIN ERROR]', JSON.stringify((err as any)?.response?.data ?? (err as any)?.message, null, 2));
  }

  return api.post(Endpoints.LOGIN, body);
};

type ChangePasswordPayload = {
  clientId: string;
  userId: string;
  userName: string;
  emailId: string;
  mobileNo?: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const isUserNotRegistered = (body: any) => {
  const message = String(
    body?.Error ??
    body?.error ??
    body?.Message ??
    body?.message ??
    ''
  ).toLowerCase();

  return body?.Success === false && message.includes('user is not registered');
};

const passwordBody = (data: ChangePasswordPayload, id?: string | number) => ({
  ...(id ? { id: Number(id) || 0, ID: Number(id) || 0 } : {}),
  ClientId: Number(data.clientId) || 0,
  clientId: Number(data.clientId) || 0,
  UserId: Number(data.userId) || 0,
  userId: Number(data.userId) || 0,
  UserName: data.userName,
  username: data.userName,
  userName: data.userName,
  MobileNo: data.mobileNo || '',
  mobileNo: data.mobileNo || '',
  Mobile: data.mobileNo || '',
  EmailId: data.emailId,
  emailId: data.emailId,
  EmailID: data.emailId,
  Email: data.emailId,
  OldPassword: data.currentPassword,
  oldpassword: data.currentPassword,
  oldPassword: data.currentPassword,
  password: data.newPassword,
  NewPassword: data.newPassword,
  newPassword: data.newPassword,
  ConfirmPassword: data.confirmPassword,
  confirmPassword: data.confirmPassword,
  usertype: 'client',
  UserType: 'client',
  SiteId: SITE_ID,
  siteId: SITE_ID,
});

export const changePasswordApi = async (data: ChangePasswordPayload) => {
  const ids = [
    data.clientId,
    data.userId,
    data.userName?.includes('-') ? data.userName.split('-').pop() : '',
  ].filter(Boolean);
  const uniqueIds = Array.from(new Set(ids));
  const candidateIds = uniqueIds.length ? uniqueIds : ['0'];

  let response = await api.post(Endpoints.CHANGE_PASSWORD, passwordBody(data, candidateIds[0]));
  if (!isUserNotRegistered(response.data)) return response;

  for (const id of candidateIds.slice(1)) {
    response = await api.post(Endpoints.CHANGE_PASSWORD, passwordBody(data, id));
    if (!isUserNotRegistered(response.data)) return response;
  }

  return api.post(Endpoints.CHANGE_PASSWORD, passwordBody(data));
};

// OTP
export const sendEmailOTPApi = (emailId: string) =>
  api.post(Endpoints.SEND_EMAIL_OTP, { emailId, siteId: SITE_ID });

export const verifyEmailOTPApi = (emailId: string, otp: string) =>
  api.post(Endpoints.VERIFY_EMAIL_OTP, { emailId, otp, siteId: SITE_ID });

export const sendMobileOTPApi = (mobileNo: string) =>
  api.post(Endpoints.SEND_MOBILE_OTP, { mobileNo, siteId: SITE_ID });

export const verifyMobileOTPApi = (mobileNo: string, otp: string) =>
  api.post(Endpoints.VERIFY_MOBILE_OTP, { mobileNo, otp, siteId: SITE_ID });

export const registerApi = (data: {
  firstName: string;
  middleName?: string;
  lastName: string;
  emailId: string;
  mobileNo: string;
  referralCode?: string;
}) => api.post(Endpoints.SIGNUP_REGISTER, { ...data, siteId: SITE_ID });

export const verifyEmailApi = (emailId: string) =>
  api.post(Endpoints.SIGNUP_VERIFY_EMAIL, { emailId });

export const saveAddressDetailsApi = (data: {
  gender: string;
  address1: string;
  address2?: string;
  address3?: string;
  city: string;
  pincode: string;
}) => api.post(Endpoints.SIGNUP_ADDRESS, { ...data, siteId: SITE_ID });

export const savePanDetailsApi = (data: {
  fullName: string;
  dateOfBirth: string;
  panCardNo: string;
  panCardImage?: string;
  gender?: string;
  address1?: string;
  address2?: string;
  address3?: string;
  city?: string;
  pincode?: string;
}) => api.post(Endpoints.SIGNUP_PAN, data);

export const saveBankDetailsApi = (data: {
  bankAccountNo: string;
  bankAccountType: string;
  ifscCode: string;
  cancelChequeImage?: string;
}) => api.post(Endpoints.SIGNUP_BANK, data);

export const saveFatcaDetailsApi = (data: {
  placeOfBirth: string;
  annualIncome: string;
  occupation: string;
  sourceOfWealth: string;
  isPoliticallyExposed: boolean;
  isIndianResident: boolean;
}) => api.post(Endpoints.SIGNUP_FATCA, data);

export const saveNomineeApi = (data: {
  addNominee: boolean;
  nominees?: {
    fullName: string;
    isMinor: boolean;
    relation: string;
    idType: string;
    idNumber: string;
    percentage?: number;
    address?: string;
  }[];
}) => api.post(Endpoints.SIGNUP_NOMINEE, data);

export const saveSignatureApi = (data: { signatureImage: string }) =>
  api.post(Endpoints.SIGNUP_SIGNATURE, data);

export const setMPinApi = (pin: string) =>
  api.post(Endpoints.SET_PIN, { mPin: pin });

export const forgotPasswordApi = (emailId: string) =>
  api.post(Endpoints.FORGOT_PASSWORD, { emailId, siteId: SITE_ID });

export const resetPasswordApi = (data: {
  emailId: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}) => api.post(Endpoints.RESET_PASSWORD, { ...data, siteId: SITE_ID });
