import { createApiClient } from "@/api/client";
import { unwrapApiResult } from "@/api/request";
import { useMutation } from "@tanstack/react-query";

const parseApiClient = createApiClient(10_000);

/**
 * Provides the GPX parsing mutation used by the route metadata form step.
 * The returned mutation accepts the uploaded `File` when invoked.
 */
export function useParseGpx() {
  return useMutation({
    mutationFn: (file: File) => {
      const body = { file: file as unknown as string };
      return unwrapApiResult(
        parseApiClient.POST("/api/route/parse-gpx/", {
          body,
          bodySerializer: (requestBody) => {
            const formData = new FormData();
            formData.set("file", requestBody.file as unknown as File);
            return formData;
          },
        }),
      );
    },
  });
}
