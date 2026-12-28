import { apiClient } from "@/api/client";
import { unwrapApiResult } from "@/api/request";
import { useStore } from "@/state/store";
import { useQuery } from "@tanstack/react-query";

export const ROUTES_QUERY_KEY = ["routes"] as const;

/**
 * Fetches the route list, scoped to the current authentication state.
 * Used by the routes index page to render the available routes.
 */
export function useRoutes() {
  const user = useStore((state) => state.user);
  const userIsAuthenticated = useStore((state) => state.userIsAuthenticated);

  return useQuery({
    queryKey: [...ROUTES_QUERY_KEY, user, userIsAuthenticated] as const,
    queryFn: ({ signal }) =>
      unwrapApiResult(apiClient.GET("/api/route/", { signal })),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 24 * 60 * 60 * 1000, // 24 hours
  });
}
