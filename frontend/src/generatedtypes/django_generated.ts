import { makeApi } from "@zodios/core";
import { z } from "zod";
import type * as z3 from "zod/v3";

type ZodiosSchema<S extends z.ZodType> = z3.ZodType<z.output<S>, z3.ZodTypeDef, z.input<S>>;
const toZodiosSchema = <S extends z.ZodType>(schema: S): ZodiosSchema<S> => schema as unknown as ZodiosSchema<S>;




const LoginRequest = z.object({ email: z.string().min(1).email(), password: z.string().min(1) });
const JwtAuthResponse = z.object({ message: z.string(), token: z.string(), user_id: z.number().int(), email: z.string().email() });
const RegisterRequest = z.object({ email: z.string().min(1).email(), password: z.string().min(6), confirm_password: z.string().min(1) });
const AuthStatus = z.object({ is_authenticated: z.boolean(), user_name: z.string().nullable() });
const ActivityTypeEnum = z.enum(["Hiking", "Running", "Cycling", "Backpacking", "Skiing", "Other"]);
const BlankEnum = z.literal("");
const Photo = z.object({ id: z.number().int(), title: z.string().max(255).optional(), url: z.string().max(1000), latitude: z.number().nullish(), longitude: z.number().nullish(), route_id: z.number().int(), has_gps: z.boolean().describe("Return True if the photo has GPS coordinates."), taken_at: z.string().datetime({ offset: true }).nullish(), taken_at_timezone: z.string().describe("Return the local IANA zone used to interpret owner-entered photo time.").nullable() });
const RouteList = z.object({ id: z.number().int(), title: z.string().max(255), activity_date: z.string().datetime({ offset: true }).nullish(), activity_type: z.union([ActivityTypeEnum, BlankEnum]).optional(), distance: z.number(), duration: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), avg_pace: z.string().regex(/^-?\d{0,4}(?:\.\d{0,2})?$/).nullish(), elevation_gain: z.string().regex(/^-?\d{0,6}(?:\.\d{0,2})?$/).nullish(), arcgis_item_id: z.string().max(32).optional(), track_point_count: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), notes: z.string().optional(), route_link: z.string().max(500).optional(), owner: z.string().email(), is_public: z.boolean().optional(), photos: z.array(Photo), created_at: z.string().datetime({ offset: true }), updated_at: z.string().datetime({ offset: true }) });
const RouteCreateRequest = z.object({ title: z.string().min(1).max(255), activity_date: z.string().datetime({ offset: true }).nullish(), activity_type: z.union([ActivityTypeEnum, BlankEnum]).optional(), distance: z.number(), duration: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), avg_pace: z.string().regex(/^-?\d{0,4}(?:\.\d{0,2})?$/).nullish(), elevation_gain: z.string().regex(/^-?\d{0,6}(?:\.\d{0,2})?$/).nullish(), arcgis_item_id: z.string().max(32).optional(), track_point_count: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), geojson: z.unknown().nullish(), notes: z.string().optional(), route_link: z.string().max(500).optional(), is_public: z.boolean().optional() });
const RouteCreate = z.object({ id: z.number().int(), title: z.string().max(255), activity_date: z.string().datetime({ offset: true }).nullish(), activity_type: z.union([ActivityTypeEnum, BlankEnum]).optional(), distance: z.number(), duration: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), avg_pace: z.string().regex(/^-?\d{0,4}(?:\.\d{0,2})?$/).nullish(), elevation_gain: z.string().regex(/^-?\d{0,6}(?:\.\d{0,2})?$/).nullish(), arcgis_item_id: z.string().max(32).optional(), track_point_count: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), geojson: z.unknown().nullish(), notes: z.string().optional(), route_link: z.string().max(500).optional(), is_public: z.boolean().optional() });
const Route = z.object({ id: z.number().int(), title: z.string().max(255), activity_date: z.string().datetime({ offset: true }).nullish(), activity_type: z.union([ActivityTypeEnum, BlankEnum]).optional(), distance: z.number(), duration: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), avg_pace: z.string().regex(/^-?\d{0,4}(?:\.\d{0,2})?$/).nullish(), elevation_gain: z.string().regex(/^-?\d{0,6}(?:\.\d{0,2})?$/).nullish(), arcgis_item_id: z.string().max(32).optional(), track_point_count: z.number().int().gte(-9223372036854776000).lte(9223372036854776000).nullish(), notes: z.string().optional(), route_link: z.string().max(500).optional(), owner: z.string().email(), is_public: z.boolean().optional(), photos: z.array(Photo), created_at: z.string().datetime({ offset: true }), updated_at: z.string().datetime({ offset: true }), geojson: z.unknown().nullish() });
const PatchedRouteUpdateRequest = z.object({ title: z.string().min(1).max(255), activity_type: ActivityTypeEnum, notes: z.string(), is_public: z.boolean() }).partial();
const PatchedPhotoUpdateRequest = z.object({ title: z.string().max(255), taken_at: z.string().datetime({ offset: true }).nullable() }).partial();
const ParseGpxRequestRequest = z.object({ file: z.instanceof(File) });
const ParseGpxResponse = z.object({ arcgis_item_id: z.string(), geojson: z.unknown(), date: z.string().datetime({ offset: true }).nullable(), distance_m: z.number(), duration_s: z.number().nullable(), avg_pace_decimal: z.number().nullable(), elevation_gain_m: z.number().nullable(), track_point_count: z.number().int().nullable() });

export const schemas = {
	LoginRequest,
	JwtAuthResponse,
	RegisterRequest,
	AuthStatus,
	ActivityTypeEnum,
	BlankEnum,
	Photo,
	RouteList,
	RouteCreateRequest,
	RouteCreate,
	Route,
	PatchedRouteUpdateRequest,
	PatchedPhotoUpdateRequest,
	ParseGpxRequestRequest,
	ParseGpxResponse,
};

export const endpoints = makeApi([
	{
		method: "get",
		path: "/api/auth/google/",
		alias: "auth_google_retrieve",
		description: `Redirect to the Google OAuth2 login URL.`,
		requestFormat: "json",
		response: toZodiosSchema(z.void()),		errors: [
			{
				status: 302,
				schema: toZodiosSchema(z.unknown())			},
		]
	},
	{
		method: "post",
		path: "/api/auth/login-jwt/",
		alias: "auth_login_jwt_create",
		description: `Authenticate with email and password and return a JWT access token.`,
		requestFormat: "json",
		parameters: [
			{
				name: "body",
				type: "Body",
				schema: toZodiosSchema(LoginRequest)			},
		],
		response: toZodiosSchema(JwtAuthResponse),	},
	{
		method: "post",
		path: "/api/auth/logout/",
		alias: "auth_logout_create",
		description: `Return a logout confirmation response.`,
		requestFormat: "json",
		response: toZodiosSchema(z.unknown()),	},
	{
		method: "post",
		path: "/api/auth/register-jwt/",
		alias: "auth_register_jwt_create",
		description: `Register a new user account and return a JWT access token.`,
		requestFormat: "json",
		parameters: [
			{
				name: "body",
				type: "Body",
				schema: toZodiosSchema(RegisterRequest)			},
		],
		response: toZodiosSchema(JwtAuthResponse),	},
	{
		method: "get",
		path: "/api/auth/status/",
		alias: "auth_status_retrieve",
		description: `Return authentication status and email for the current user.`,
		requestFormat: "json",
		response: toZodiosSchema(AuthStatus),	},
	{
		method: "get",
		path: "/api/route/",
		alias: "route_list",
		description: `API view to list routes visible to the user or create a new route.`,
		requestFormat: "json",
		response: toZodiosSchema(z.array(RouteList)),	},
	{
		method: "post",
		path: "/api/route/",
		alias: "route_create",
		description: `API view to list routes visible to the user or create a new route.`,
		requestFormat: "json",
		parameters: [
			{
				name: "body",
				type: "Body",
				schema: toZodiosSchema(RouteCreateRequest)			},
		],
		response: toZodiosSchema(RouteCreate),	},
	{
		method: "get",
		path: "/api/route/:id/",
		alias: "route_retrieve",
		description: `API view to retrieve, update, or delete a single route.`,
		requestFormat: "json",
		parameters: [
			{
				name: "id",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
		],
		response: toZodiosSchema(Route),	},
	{
		method: "patch",
		path: "/api/route/:id/",
		alias: "route_partial_update",
		description: `API view to retrieve, update, or delete a single route.`,
		requestFormat: "json",
		parameters: [
			{
				name: "body",
				type: "Body",
				schema: toZodiosSchema(PatchedRouteUpdateRequest)			},
			{
				name: "id",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
		],
		response: toZodiosSchema(Route),	},
	{
		method: "delete",
		path: "/api/route/:id/",
		alias: "route_destroy",
		description: `API view to retrieve, update, or delete a single route.`,
		requestFormat: "json",
		parameters: [
			{
				name: "id",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
		],
		response: toZodiosSchema(z.void()),	},
	{
		method: "post",
		path: "/api/route/:id/photos/",
		alias: "route_photos_create",
		description: `Accept an image file, extract GPS EXIF, upload to Cloudinary, save Photo record.`,
		requestFormat: "json",
		parameters: [
			{
				name: "id",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
		],
		response: toZodiosSchema(Photo),	},
	{
		method: "patch",
		path: "/api/route/:id/photos/:photo_pk/",
		alias: "route_photos_partial_update",
		description: `Change only the optional title and aware taken-at time of a photo.`,
		requestFormat: "json",
		parameters: [
			{
				name: "body",
				type: "Body",
				schema: toZodiosSchema(PatchedPhotoUpdateRequest)			},
			{
				name: "id",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
			{
				name: "photo_pk",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
		],
		response: toZodiosSchema(Photo),	},
	{
		method: "delete",
		path: "/api/route/:id/photos/:photo_pk/",
		alias: "route_photos_destroy",
		description: `Delete the hosted image first, then its database record.`,
		requestFormat: "json",
		parameters: [
			{
				name: "id",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
			{
				name: "photo_pk",
				type: "Path",
				schema: toZodiosSchema(z.number().int())			},
		],
		response: toZodiosSchema(z.void()),	},
	{
		method: "post",
		path: "/api/route/parse-gpx/",
		alias: "route_parse_gpx_create",
		description: `Accept a GPX file, parse it, upload to ArcGIS, and return metadata.`,
		requestFormat: "form-data",
		parameters: [
			{
				name: "body",
				type: "Body",
				schema: toZodiosSchema(z.object({ file: z.instanceof(File) }))			},
		],
		response: toZodiosSchema(ParseGpxResponse),	},
]);
