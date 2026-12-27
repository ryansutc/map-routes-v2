export class ApiError extends Error {
  public readonly status: number;
  public readonly data: unknown;

  constructor(status: number, data: unknown) {
    super(`Request failed with status code ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

type ApiResult<T> = {
  data?: T;
  error?: unknown;
  response: Response;
};

/** Convert openapi-fetch's result shape into the rejection behavior callers expect. */
export async function unwrapApiResult<T>(
  request: Promise<ApiResult<T>>,
): Promise<T> {
  const result = await request;
  if (!result.response.ok || result.error !== undefined) {
    throw new ApiError(result.response.status, result.error);
  }
  return result.data as T;
}
