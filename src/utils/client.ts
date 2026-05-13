import type { User } from '../store/authStore';

export function getEffectiveClientId(user?: User | null): string {
  const userNameClientId = user?.userName?.includes('-')
    ? user.userName.split('-').pop() ?? ''
    : '';

  if (userNameClientId) {
    return userNameClientId;
  }

  if (user?.clientId && user.clientId === user.userId) {
    return '';
  }

  return user?.clientId || user?.userId || '';
}

export function hasStaleClientId(user?: User | null): boolean {
  return !!user?.clientId && !!user?.userId && user.clientId === user.userId && !user?.userName?.includes('-');
}

export function getEffectiveSiteMemberId(user?: User | null): string {
  return user?.siteMemberId || user?.userId || '';
}
