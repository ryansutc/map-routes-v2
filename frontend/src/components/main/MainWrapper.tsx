import { apiClient } from "@/api/client";
import { unwrapApiResult } from "@/api/request";
import {
  clearClientAuthentication,
  isUnauthorizedError,
} from "@/auth/clientSession";
import { ROUTES_QUERY_KEY } from "@/hooks/useRoutes";
import { useStore } from "@/state/store";
import { Grid } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export default function MainWrapper({ children }: React.PropsWithChildren) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<unknown>(null);
  const userIsAuthenticated = useStore((s) => s.userIsAuthenticated);
  const setUserIsAuthenticated = useStore((s) => s.setUserIsAuthenticated);
  const setUser = useStore((s) => s.setUser);

  useEffect(() => {
    async function checkStatus() {
      try {
        const userInfo = await unwrapApiResult(
          apiClient.GET("/api/auth/status/"),
        );
        // The OAuth callback page may have set auth state directly (from the
        // redirect token) while this request was in flight. Don't let a
        // stale response that predates the token clobber that newer state.
        if (useStore.getState().userIsAuthenticated !== undefined) {
          return;
        }
        if (userInfo && userInfo.is_authenticated) {
          setUser(userInfo.user_name!);
          setUserIsAuthenticated(userInfo.is_authenticated);
        } else {
          setUserIsAuthenticated(false);
        }
      } catch (e) {
        if (
          isUnauthorizedError(e) &&
          useStore.getState().userIsAuthenticated === undefined
        ) {
          clearClientAuthentication();
          return;
        }
        console.error("Failed to get user info: ", e);
        setError(e);
        return;
      }
    }
    if (userIsAuthenticated === undefined) {
      // we have not attempted to get login status yet:

      checkStatus();
    } else {
      // if authenticated status changes, refetch the routes list
      queryClient.invalidateQueries({ queryKey: ROUTES_QUERY_KEY });
    }
  }, [queryClient, setUser, setUserIsAuthenticated, userIsAuthenticated]);

  // TODO: Fixme into a snackbar and let the content render
  if (error) {
    const errorMessage =
      typeof error === "string"
        ? error
        : error instanceof Error
          ? error.message
          : JSON.stringify(error);
    return `Something went wrong: ${errorMessage}`;
  }
  return (
    <Grid
      id="rootWrapper"
      container
      spacing={2}
      sx={{
        width: "100%",
        "& > *": {
          width: "100%",
        },
        height: "100vH",
      }}
    >
      {children}
    </Grid>
  );
}
