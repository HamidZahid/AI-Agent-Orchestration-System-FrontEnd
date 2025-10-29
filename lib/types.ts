// Enums and Type Aliases
export type OrchestrationMode = 'sequential' | 'parallel';

export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type WebhookStatus = 'pending' | 'sent' | 'failed' | null;

// Request Types
export interface ProcessRequest {
  text: string; // 10-10000 characters
  orchestration_mode: OrchestrationMode;
  webhook_url?: string; // Optional
  webhook_secret?: string; // Optional
}

// Response Types
export interface ProcessingResponse {
  request_id: string;
  status: ProcessingStatus; // Typically "pending" on initial response
  message: string;
  webhook_registered: boolean;
}

export interface AgentResult {
  agent_name: string;
  result_data: Record<string, unknown>;
  execution_time: number;
  status: 'success' | 'error';
  error_message?: string;
}

export interface AggregatedResult {
  request_id: string;
  summary: string;
  sentiment: {
    sentiment: string;
    confidence: number;
  };
  entities: {
    persons: string[];
    organizations: string[];
    locations: string[];
    dates: string[];
  };
  agent_results: AgentResult[];
  total_execution_time: number;
  created_at: string;
  webhook_status?: WebhookStatus;
  webhook_attempts?: number;
}

// Results List Response (matches API.md structure)
export interface ResultsResponse {
  items: AggregatedResult[];
  total: number;
  page: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
}

// Filter Parameters
export interface ResultsFilterParams {
  page?: number;
  page_size?: number; // 1-100, default 20
  status?: ProcessingStatus;
  webhook_status?: 'pending' | 'sent' | 'failed';
  start_date?: string; // ISO date string
  end_date?: string; // ISO date string
}

// Health Check Response
export interface HealthResponse {
  status: string;
  database: string;
  openai: string;
  timestamp: string;
}

// Webhook Log Entry
export interface WebhookLog {
  id: string;
  request_id: string;
  webhook_url: string;
  status_code: number | null;
  response_body: string | null;
  error_message: string | null;
  attempt_number: number;
  created_at: string;
}

// Error Response (matches API.md structure)
export interface ApiError {
  error: string;
  message: string;
  request_id?: string;
}

// Polling Options
export interface PollingOptions {
  timeoutMs?: number; // Default 300000 (5 minutes)
  intervalMs?: number; // Default 2000 (2 seconds)
}
