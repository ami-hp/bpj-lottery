
import { AppError } from "@/lib/app-error";
import type {
  ActionResult,
  ActionError,
} from "@/lib/action-result";

type ValidationIssue = {
  path: readonly PropertyKey[];
  message: string;
};

function getDatabaseErrorCode(
    error: unknown
): string | undefined {
  if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string"
  ) {
    return error.code;
  }

  return undefined;
}

function getFieldPath(
    path: readonly PropertyKey[]
): string {
  return path
      .map((segment) => {
        if (typeof segment === "symbol") {
          return segment.description ?? "unknown";
        }

        return String(segment);
      })
      .join(".");
}

export function invalidInput<T>(
    issues: readonly ValidationIssue[]
): ActionResult<T> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of issues) {
    const field = issue.path.length
        ? getFieldPath(issue.path)
        : "_form";

    fieldErrors[field] ??= [];
    fieldErrors[field].push(issue.message);
  }

  return {
    ok: false,
    error: {
      code: "VALIDATION_ERROR",
      message: "Please correct the submitted fields.",
      fieldErrors,
    },
  };
}

export function actionFailure<T>(
    error: unknown
): ActionResult<T> {
  if (error instanceof AppError) {
    return {
      ok: false,
      error: {
        code: error.code,
        message: error.message,
      },
    };
  }

  const databaseCode = getDatabaseErrorCode(error);

  let actionError: ActionError;

  switch (databaseCode) {
    case "P2002":
      actionError = {
        code: "CONFLICT",
        message: "A conflicting record already exists.",
      };
      break;

    case "P2025":
      actionError = {
        code: "NOT_FOUND",
        message: "The requested record was not found.",
      };
      break;

    case "P2003":
      actionError = {
        code: "CONFLICT",
        message: "This operation conflicts with related records.",
      };
      break;

    default:
      console.error("Unexpected backend error:", error);

      actionError = {
        code: "INTERNAL",
        message: "An unexpected error occurred. Please try again.",
      };
  }

  return {
    ok: false,
    error: actionError,
  };
}
