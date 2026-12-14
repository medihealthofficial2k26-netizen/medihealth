import { AxiosError } from "axios";
import { toast } from "sonner";
import type { ApiError } from "@/types";

export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiError | undefined;
    if (data?.message) return data.message;
    if (error.message) return error.message;
  }

  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export function handleApiError(error: unknown, fallback?: string): void {
  const message = fallback ?? getErrorMessage(error);

  if (error instanceof AxiosError) {
    const status = error.response?.status;

    if (status === 401) {
      toast.error("Session expired. Please sign in again.");
      return;
    }

    if (status === 403) {
      toast.error("You do not have permission to perform this action.");
      return;
    }

    if (status === 404) {
      toast.error("The requested resource was not found.");
      return;
    }

    if (status && status >= 500) {
      toast.error("Server error. Please try again later.");
      return;
    }
  }

  toast.error(message);
}
