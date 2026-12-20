export type ParticipantFormState =
    | {
  status: "idle";
  message: "";
}
    | {
  status: "success";
  message: string;
  name: string;
}
    | {
  status: "error";
  message: string;
};
