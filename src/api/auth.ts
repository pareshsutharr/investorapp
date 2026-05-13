import api from './axiosInstance';
import { Endpoints, SITE_ID } from '../../constants/Endpoints';

export const loginApi = (data: { username: string; password: string }) =>
  api.post(Endpoints.LOGIN, {
    username: data.username,
    password: data.password,
    SiteId: String(SITE_ID),
    logintype: 'client',
    IsLoginFromApp: true,
    OTP: '',
    member: '',
    remember_me: false,
    siteName: '',
  });

// OTP
export const sendEmailOTPApi = (emailId: string) =>
  api.post(Endpoints.SEND_EMAIL_OTP, { emailId, siteId: SITE_ID });

export const verifyEmailOTPApi = (emailId: string, otp: string) =>
  api.post(Endpoints.VERIFY_EMAIL_OTP, { emailId, otp, siteId: SITE_ID });

export const sendMobileOTPApi = (mobileNo: string) =>
  api.post(Endpoints.SEND_MOBILE_OTP, { mobileNo, siteId: SITE_ID });

export const verifyMobileOTPApi = (mobileNo: string, otp: string) =>
  api.post(Endpoints.VERIFY_MOBILE_OTP, { mobileNo, otp, siteId: SITE_ID });

export const forgotPasswordApi = (email: string) =>
  api.post(Endpoints.FORGOT_PASSWORD, { emailId: email, siteId: SITE_ID });

export const changePasswordApi = (data: { currentPassword: string; newPassword: string }) =>
  api.post(Endpoints.CHANGE_PASSWORD, data);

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
  nominees?: Array<{
    fullName: string;
    isMinor: boolean;
    relation: string;
    idType: string;
    idNumber: string;
    percentage?: number;
    address?: string;
  }>;
}) => api.post(Endpoints.SIGNUP_NOMINEE, data);

export const saveSignatureApi = (data: { signatureImage: string }) =>
  api.post(Endpoints.SIGNUP_SIGNATURE, data);

export const setMPinApi = (pin: string) =>
  api.post(Endpoints.SET_PIN, { mPin: pin });
