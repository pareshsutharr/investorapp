export function tokenFromLoginResponse(data: any): string {
  return String(
    data?.AuthTokenDetails?.access_token ??
    data?.access_token ??
    data?.token ??
    data?.Token ??
    ''
  );
}

export function userFromLoginResponse(data: any): any {
  return data?.loginUser ?? data?.userData ?? data?.UserData ?? data?.user ?? {};
}
