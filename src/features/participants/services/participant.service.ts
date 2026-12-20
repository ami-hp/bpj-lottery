
import "server-only";

import { participantRepository } from
      "@/features/participants/repositories/participant.repository";

import type {
  CreateParticipantInput,
  RenameParticipantInput,
  SetParticipantActiveInput,
} from "@/features/participants/schemas/participant.schema";

export async function listParticipants() {
  return participantRepository.findAll();
}

export async function createParticipant(
    input: CreateParticipantInput
) {
  return participantRepository.create(input.name);
}

export async function renameParticipant(
    input: RenameParticipantInput
) {
  return participantRepository.updateName(
      input.id,
      input.name
  );
}

export async function setParticipantActive(
    input: SetParticipantActiveInput
) {
  return participantRepository.setActive(
      input.id,
      input.isActive
  );
}
