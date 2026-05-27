// RTK Query
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import type { APIResponse, AuthResponse } from "../../types/response.type";
import type { RootState } from "../store";
import { logout, setAuth } from "@/store/authSlice";
import type { User } from "@/types/user.type";
interface LoginRequest {
  email: string;
  password: string;
}

interface ErrorResponse {
  message?: string;
}

interface RefreshTokenResponse {
  data?: {
    accessToken?: string;
    refreshToken?: string;
  };
}

interface RegsisterRequest {
  name: string;
  phone: string;
  email: string;
  password: string;
}

interface SearchUserResponse {
  users: User[];
}

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;

    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    return headers;
  },
});

const customBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (agrs, api, extraOptions) => {
  let result = await baseQuery(agrs, api, extraOptions);

  if (result.error?.status === 401) {
    const errorData = result.error.data as ErrorResponse;

    if (errorData.message === "Access denied, token expired") {
      const refreshToken = (api.getState() as RootState).auth.refreshToken;

      if (refreshToken) {
        let refreshResult = await baseQuery(
          {
            url: "/auth/refresh",
            method: "POST",
            body: {
              refreshToken,
            },
          },
          api,
          extraOptions
        );

        const newAccessToken = (refreshResult.data as RefreshTokenResponse)
          ?.data?.accessToken;

        if (newAccessToken) {
          api.dispatch(
            setAuth({
              accessToken: newAccessToken,
              refreshToken: refreshToken,
            })
          );

          result = await baseQuery(agrs, api, extraOptions);
        } else {
          api.dispatch(logout());
          window.location.reload();
        }
      }
    } else {
      api.dispatch(logout());
      window.location.reload();
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: customBaseQuery,
  tagTypes: ["User", "Board"],

  endpoints: (builder) => ({
    login: builder.mutation<APIResponse<AuthResponse>, LoginRequest>({
      query: (loginData) => ({
        url: "/auth/login",
        method: "POST",
        body: loginData,
      }),
    }),
    register: builder.mutation<APIResponse<User>, RegsisterRequest>({
      query: (userData) => ({
        url: "/auth/register",
        method: "POST",
        body: userData,
      }),
    }),
    getProfile: builder.query<APIResponse<User>, void>({
      query: () => ({
        url: "/auth/me",
      }),
    }),
    logout: builder.mutation<{ success: string; message: string }, void>({
      query: () => ({
        url: "./auth/logout",
        method: "POST",
      }),
    }),

    searchUser: builder.query<
      APIResponse<SearchUserResponse>,
      { search: string; page: number; limit: number }
    >({
      query: ({ search, page, limit }) => ({
        url: `/user/search`,
        params: {
          search,
          page,
          limit,
        },
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useGetProfileQuery,
  useLogoutMutation,
  useRegisterMutation,
  useSearchUserQuery,
} = baseApi;
