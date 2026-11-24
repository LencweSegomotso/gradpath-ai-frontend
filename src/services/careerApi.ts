export type LivePredictionRequest = { text: string };
export type LivePredictionResponse = {
  familyCode: string;
  familyName: string;
  confidence: number;
  probabilities: unknown;
};

export class CareerApiError extends Error {
  constructor(public status: number | 'network' | 'timeout', message: string) {
    super(message);
    this.name = 'CareerApiError';
  }
}

const messages: Record<number, string> = {
  400: 'The CV text could not be accepted. Check that it is not blank and try again.',
  401: 'Your live session is missing or has expired.',
  403: 'Your live account is not allowed to run this prediction.',
  429: 'Too many prediction requests. Wait a moment and retry.',
  502: 'The live service returned an unexpected prediction format.',
  503: 'The prediction service is temporarily unavailable.',
};

export async function predictCareerFamilyLive(text: string, accessToken: string, signal?: AbortSignal): Promise<LivePredictionResponse> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (!baseUrl) throw new CareerApiError('network', 'Live prediction is not configured yet. Use the built-in analysis.');
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener('abort', abortFromCaller, { once: true });
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/career-family/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ text } satisfies LivePredictionRequest),
      signal: controller.signal,
    });
    if (!response.ok) throw new CareerApiError(response.status, messages[response.status] ?? 'The live prediction could not be completed.');
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== 'object' || !('familyCode' in payload) || !('familyName' in payload) || !('confidence' in payload) || !('probabilities' in payload)) throw new CareerApiError(502, messages[502]);
    return payload as LivePredictionResponse;
  } catch (error) {
    if (error instanceof CareerApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') throw new CareerApiError('timeout', 'The live prediction timed out. Retry when the service is available.');
    throw new CareerApiError('network', 'The live prediction could not be reached. Check the connection and retry.');
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}
