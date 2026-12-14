import { clearUserSession } from "../utils/userSession";
import ApiError from "./ApiError";

export const handleApiError = (error) => {
  if (
    error instanceof ApiError &&
    error.statusCode === 401
  ) {
    clearUserSession();
    window.location.replace("/login");
  }

  throw error;//passing the error back to caller
};