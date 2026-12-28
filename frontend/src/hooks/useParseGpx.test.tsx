// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { describe, expect, it, vi } from "vitest";

import { useParseGpx } from "./useParseGpx";

const mocks = vi.hoisted(() => ({
  parseGpx: vi.fn(),
}));

vi.mock("@/api/client", () => ({
  createApiClient: () => ({ POST: mocks.parseGpx }),
}));

describe("useParseGpx", () => {
  it("sends the GPX file as multipart data", async () => {
    mocks.parseGpx.mockImplementation(() =>
      Promise.resolve({
        data: {},
        error: undefined,
        response: new Response(null, { status: 200 }),
      }),
    );
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    const wrapper = ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useParseGpx(), { wrapper });
    const file = new File(["<gpx />"], "route.gpx", {
      type: "application/gpx+xml",
    });

    await act(() => result.current.mutateAsync(file));

    expect(mocks.parseGpx).toHaveBeenCalledWith(
      "/api/route/parse-gpx/",
      expect.objectContaining({
        body: { file },
        bodySerializer: expect.any(Function),
      }),
    );
    const options = mocks.parseGpx.mock.calls[0]?.[1];
    const formData = options?.bodySerializer?.({
      file: file as unknown as string,
    });
    expect(formData).toBeInstanceOf(FormData);
    expect(formData?.get("file")).toBe(file);
  });
});
