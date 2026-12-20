
export type AppErrorCode =
    | "NOT_FOUND"
    | "CONFLICT"
    | "INVALID_STATE"
    | "NO_ACTIVE_PARTICIPANTS";

export class AppError extends Error {
  public readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message);

    this.name = "AppError";
    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
