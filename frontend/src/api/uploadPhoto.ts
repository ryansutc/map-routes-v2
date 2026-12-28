import { ApiError } from "@/api/request";
import { createFetchWithTimeout } from "@/api/client";
import type { PhotoDto } from "@/types/api";
import { BACKEND_DOMAIN, PHOTO_UPLOAD_TIMEOUT } from "@/utils/environment";

/** Upload a photo using the multipart endpoint omitted from the OpenAPI request schema. */
export async function uploadPhoto(
  routeId: number,
  file: File,
  title?: string,
): Promise<PhotoDto> {
  const body = new FormData();
  body.append("file", file);
  if (title) body.append("title", title);

  const headers = new Headers();
  const token = localStorage.getItem("token");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await createFetchWithTimeout(PHOTO_UPLOAD_TIMEOUT)(
    new URL(`/api/route/${routeId}/photos/`, BACKEND_DOMAIN),
    { method: "POST", body, headers, credentials: "include" },
  );
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    data = undefined;
  }
  if (!response.ok) throw new ApiError(response.status, data);
  return data as PhotoDto;
}
