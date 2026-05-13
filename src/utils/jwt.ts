export function decodeJwtPayload(token: string): Record<string, any> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return {};
    let payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    while (payload.length % 4 !== 0) payload += '=';
    return JSON.parse(atob(payload));
  } catch {
    return {};
  }
}

// Extract the Midasx internal clientId from JWT claims
export function extractClientIdFromToken(token: string): string {
  const p = decodeJwtPayload(token);
  console.log('[JWT Claims]', JSON.stringify(p, null, 2));
  return String(
    p.ClientId ??
    p.clientId ??
    p.nameid ??
    p['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
    p.sub ??
    ''
  );
}
