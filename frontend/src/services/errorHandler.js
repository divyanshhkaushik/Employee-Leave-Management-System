import { clearUserSession } from "../utils/userSession";
import ApiError from "./ApiError";

export const handleApiError = (error, requestUrl) => {
  const isLoginRequest = requestUrl === '/api/auth/login'

  if (
    error instanceof ApiError &&
    error.statusCode === 401 &&
    !isLoginRequest
  ) {
    clearUserSession();
    window.location.replace("/login");
  }

  throw error;//passing the error back to caller
};