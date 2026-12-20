
import { z } from "zod";

export const participantIdSchema = z
    .string()
    .trim()
    .min(1, "Participant ID is required.")
    .max(64);

export const participantNameSchema = z
    .string()
    .trim()
    .min(1, "Participant name is required.")
    .max(48, "Participant name cannot exceed 48 characters.")
    .transform((value) => value.normalize("NFC"));

export const createParticipantSchema = z.object({
  name: participantNameSchema,
});

export const renameParticipantSchema = z.object({
  id: participantIdSchema,
  name: participantNameSchema,
});

export const setParticipantActiveSchema = z.object({
  id: participantIdSchema,
  isActive: z.boolean(),
});

export type CreateParticipantInput = z.infer<
    typeof createParticipantSchema
>;

export type RenameParticipantInput = z.infer<
    typeof renameParticipantSchema
>;

export type SetParticipantActiveInput = z.infer<
    typeof setParticipantActiveSchema
>;
