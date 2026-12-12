const DEV = import.meta.env.DEV;
const authApi = '/api/auth';
const authReturn = DEV ? '?return=vite' : '';

export const LOGIN_URL = `${authApi}/login${authReturn}`;
export const CHANGE_USER_URL = `${authApi}/change_user${authReturn}`;
