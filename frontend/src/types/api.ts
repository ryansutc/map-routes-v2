import type { components } from "@/api/generated/schema";

/** DTO aliases backed by the generated OpenAPI components. */

export type PhotoDto = components["schemas"]["Photo"];
export type ParseGpxResponse = components["schemas"]["ParseGpxResponse"];
export type RouteListResponseDto = components["schemas"]["RouteList"];
export type RouteResponseDto = components["schemas"]["Route"];
export type RouteWriteDto = components["schemas"]["RouteCreateRequest"];
export type LoginModel = components["schemas"]["LoginRequest"];
export type JwtAuthResponse = components["schemas"]["JwtAuthResponse"];
export type RegisterModel = components["schemas"]["RegisterRequest"];
export type AuthStatusResponse = components["schemas"]["AuthStatus"];
