const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
const API_VERSION = '/api/v1';

/**
 * Get the full API base URL including version
 */
export const getApiBaseUrl = (): string => {
  return `${API_BASE_URL}${API_VERSION}`;
};

/**
 * Get the base URL without version (for health checks or other non-versioned endpoints)
 */
export const getBaseUrl = (): string => {
  return API_BASE_URL;
};

export { API_VERSION };

