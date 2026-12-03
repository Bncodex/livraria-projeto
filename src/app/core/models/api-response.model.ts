export interface ApiResponseEnvelope<T> {
  statusCode: number;
  timestamp: string;
  path: string;
  data: T;
}
