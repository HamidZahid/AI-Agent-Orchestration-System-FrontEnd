import axios, { AxiosInstance, AxiosError } from 'axios';
import { getApiBaseUrl, getBaseUrl } from '@/app/api/config';
import type {
  ProcessRequest,
  ProcessingResponse,
  AggregatedResult,
  ResultsResponse,
  ResultsFilterParams,
  HealthResponse,
  WebhookLog,
  ApiError,
  PollingOptions,
} from './types';
import { pollResult } from './polling';

/**
 * Generate a request ID for tracking
 */
function generateRequestId(): string {
  return crypto.randomUUID();
}

// Create axios instance with API v1 base URL
const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor - Add X-Request-ID header
apiClient.interceptors.request.use(
  (config) => {
    // Add request ID header for tracking
    config.headers['X-Request-ID'] = generateRequestId();
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response) {
      // Server responded with error status
      const apiError = error.response.data;
      if (apiError && typeof apiError === 'object' && 'message' in apiError) {
        // Use API error model
        const errorMessage = apiError.message || 'An error occurred';
        const errorObj = new Error(errorMessage) as any;
        errorObj.status = error.response.status;
        errorObj.request_id = apiError.request_id;
        errorObj.error = apiError.error;
        return Promise.reject(errorObj);
      }
      // Fallback for non-standard error responses
      const message = error.message || 'An error occurred';
      return Promise.reject(new Error(message));
    } else if (error.request) {
      // Request was made but no response received
      return Promise.reject(new Error('Network error. Please check your connection.'));
    } else {
      // Something else happened
      return Promise.reject(error);
    }
  }
);

/**
 * Submit text for processing
 * Returns ProcessingResponse with request_id and status: "pending"
 */
export const processText = async (request: ProcessRequest): Promise<ProcessingResponse> => {
  try {
    const response = await apiClient.post<ProcessingResponse>('/process', request);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get processing result by request_id
 * Returns 404 if result is not ready yet
 */
export const getResult = async (requestId: string): Promise<AggregatedResult> => {
  try {
    const response = await apiClient.get<AggregatedResult>(`/results/${requestId}`);
    const data = response.data;
    
    // Check if response indicates processing (not ready yet)
    // API might return 200 with status: "processing" in body
    if ('status' in data && (data as any).status === 'processing') {
      const error = new Error('Processing result not yet available') as any;
      error.status = 200; // API returned 200 but with processing status
      error.isNotReady = true;
      throw error;
    }
    
    return data;
  } catch (error: any) {
    // Handle 404 specifically for "not ready yet"
    if (error.response?.status === 404 || error.isNotReady) {
      const err = new Error('Processing result not yet available') as any;
      err.status = error.response?.status || 404;
      err.isNotReady = true;
      throw err;
    }
    throw error;
  }
};

/**
 * Poll for a result until it's ready or timeout
 * Uses the polling utility with configurable options
 */
export const pollResultUntilReady = async (
  requestId: string,
  options: PollingOptions = {}
): Promise<AggregatedResult> => {
  return pollResult(requestId, options);
};

/**
 * Get paginated results with filters
 * Supports all query parameters from API.md
 */
export const getResults = async (params: ResultsFilterParams = {}): Promise<ResultsResponse> => {
  try {
    const queryParams = {
      page: params.page ?? 1,
      page_size: params.page_size ?? 20,
      ...(params.status && { status: params.status }),
      ...(params.webhook_status && { webhook_status: params.webhook_status }),
      ...(params.start_date && { start_date: params.start_date }),
      ...(params.end_date && { end_date: params.end_date }),
    };

    const response = await apiClient.get<ResultsResponse>('/results', {
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get health check status
 * Uses base URL without /api/v1 prefix
 */
export const getHealth = async (): Promise<HealthResponse> => {
  try {
    const response = await axios.get<HealthResponse>(`${getBaseUrl()}/api/v1/health`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get webhook logs for a request
 */
export const getWebhookLogs = async (requestId: string): Promise<WebhookLog[]> => {
  try {
    const response = await apiClient.get<WebhookLog[]>(`/webhook-logs/${requestId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Manually retry webhook delivery
 */
export const retryWebhook = async (requestId: string): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post<{ message: string }>(`/webhook/retry/${requestId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
