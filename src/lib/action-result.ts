
export interface ActionError {
  code:
      | "VALIDATION_ERROR"
      | "NOT_FOUND"
      | "CONFLICT"
      | "INVALID_STATE"
      | "NO_ACTIVE_PARTICIPANTS"
      | "INTERNAL";

  message: string;

  fieldErrors?: Record<string, string[]>;
}

export type ActionResult<T> =
    | {
  ok: true;
  data: T;
}
    | {
  ok: false;
  error: ActionError;
};
