import type { AggregatedResult } from './types';

/**
 * Normalizes API response data to ensure consistent structure
 * Handles cases where API returns empty objects or missing properties
 */
export function normalizeResult(data: AggregatedResult): AggregatedResult {
  console.log('[normalizeResult] Input data:', JSON.stringify(data, null, 2));
  console.log('[normalizeResult] Input structure check:', {
    summary: { value: data.summary, type: typeof data.summary, exists: 'summary' in data },
    sentiment: { 
      value: data.sentiment, 
      type: typeof data.sentiment,
      isObject: data.sentiment && typeof data.sentiment === 'object',
      hasSentimentProp: data.sentiment && 'sentiment' in data.sentiment,
      sentimentValue: data.sentiment?.sentiment,
    },
    entities: {
      value: data.entities,
      type: typeof data.entities,
      isObject: data.entities && typeof data.entities === 'object',
      hasPersons: data.entities && 'persons' in data.entities,
      personsValue: data.entities?.persons,
    },
    agent_results: {
      value: data.agent_results,
      isArray: Array.isArray(data.agent_results),
      length: data.agent_results?.length,
    },
  });

  const normalized = {
    ...data,
    // Ensure summary is a string (not null/undefined)
    summary: data.summary ?? '',
    // Normalize sentiment - ensure it's an object with sentiment and confidence
    sentiment: data.sentiment && typeof data.sentiment === 'object' && 'sentiment' in data.sentiment
      ? {
          sentiment: data.sentiment.sentiment ?? '',
          confidence: data.sentiment.confidence ?? 0,
        }
      : {
          sentiment: '',
          confidence: 0,
        },
    // Normalize entities - ensure arrays exist
    entities: data.entities || {
      persons: [],
      organizations: [],
      locations: [],
      dates: [],
    },
    // Ensure agent_results is an array
    agent_results: Array.isArray(data.agent_results) ? data.agent_results : [],
    // Ensure total_execution_time is a number
    total_execution_time: typeof data.total_execution_time === 'number' ? data.total_execution_time : 0,
    // Ensure created_at is a string
    created_at: data.created_at || new Date().toISOString(),
  };

  console.log('[normalizeResult] Output data:', JSON.stringify(normalized, null, 2));
  console.log('[normalizeResult] Output structure check:', {
    summary: { value: normalized.summary, length: normalized.summary.length },
    sentiment: {
      value: normalized.sentiment,
      sentimentValue: normalized.sentiment.sentiment,
      confidenceValue: normalized.sentiment.confidence,
    },
    entities: {
      personsLength: normalized.entities.persons.length,
      orgsLength: normalized.entities.organizations.length,
      locationsLength: normalized.entities.locations.length,
      datesLength: normalized.entities.dates.length,
    },
    agentResultsLength: normalized.agent_results.length,
    totalExecutionTime: normalized.total_execution_time,
  });

  return normalized;
}

