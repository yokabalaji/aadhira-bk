import axios, { AxiosRequestConfig } from "axios";
import config from "../config";
import events from "./events";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { HttpError } from "../middlewares/error.middleware";
import dotenv from "dotenv";
dotenv.config();
export interface RequestConfig {
  baseURL?: string;
  urlParam?: string;
  headers?: Record<string, string>;
  data?: any;
  params?: Record<string, any>;
}

export default async function useApi(
  req: AuthenticatedRequest,
  event: string,
  { baseURL, urlParam, headers, ...configOverrides }: RequestConfig = {}
) {
  const { USER_PORT, ADMIN_PORT, HISTORY_PORT, BASE_URL } = process.env;
  const eventConfig = events[event];

  if (!eventConfig) {
    throw new Error(`Event "${event}" not found in events configuration.`);
  }

  const { url, method, service } = eventConfig;

  try {
    if (!("authorization" in req.headers)) {
      throw new HttpError("Unauthorized access - missing token", 401);
    }

    const servicePort =
      service === "user-service"
        ? USER_PORT
        : service === "admin-service"
        ? ADMIN_PORT
        : service === "history-service"
        ? HISTORY_PORT
            : "";
    
    const response = await axios({
      url: `${baseURL ?? config.BASE_URL ?? BASE_URL}${!!baseURL ? "" : servicePort}/${url}${
        urlParam ? `/${urlParam}` : ""
      }`,
      method,
      headers: {
        Authorization: req.headers.authorization,
        ...(headers || {}),
      },
      ...configOverrides,
    });

    return response.data;
  } catch (error: any) {
    console.error(`Error calling "${event}" API:`, error);
    throw new Error(error.message ?? "Unknown API error");
  }
};