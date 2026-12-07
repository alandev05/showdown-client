import { z } from "zod";
import type { Role } from "./types";

type FieldErrors = Record<string, string>;

const USERNAME_PATTERN = /^[A-Za-z0-9_-]{3,30}$/;
const MAX_HANDS = 5000;

interface ProfileFields {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  githubHandle: string;
  organization: string;
}


function requiredText(errorMessage: string) {
  return z.string(errorMessage).trim().min(1, errorMessage);
}

const profileSchema = z.object({
  firstName: requiredText("first name required"),
  lastName: requiredText("last name required"),
  email: requiredText("email required").pipe(z.email("invalid email")),
  phone: z.string().trim().max(20, "max 20 characters"),
});

const playerSchema = profileSchema.extend({
  githubHandle: requiredText("github username required"),
});

const organizerSchema = profileSchema.extend({
  organization: requiredText("organization required"),
});

const accountSchema = z.object({
  username: requiredText("username required").regex(
    USERNAME_PATTERN,
    "3 to 30 letters, numbers, _ or -",
  ),
  password: z.string().min(6, "at least 6 characters"),
});

const HANDS_ERROR_MESSAGE = `whole number from 1 to ${MAX_HANDS}`;
const PRIZE_ERROR_MESSAGE = "must be 0 or more";

const tournamentSchema = z.object({
  name: requiredText("name required").max(80, "max 80 characters"),
  handsPerMatch: requiredText(HANDS_ERROR_MESSAGE).pipe(
    z.coerce
      .number<string>(HANDS_ERROR_MESSAGE)
      .int(HANDS_ERROR_MESSAGE)
      .min(1, HANDS_ERROR_MESSAGE)
      .max(MAX_HANDS, HANDS_ERROR_MESSAGE),
  ),
  prizePool: requiredText(PRIZE_ERROR_MESSAGE).pipe(
    z.coerce.number<string>(PRIZE_ERROR_MESSAGE).min(0, PRIZE_ERROR_MESSAGE),
  ),
});


// first error per field
function toFieldErrors(result: z.ZodSafeParseResult<unknown>): FieldErrors {
  const errors: FieldErrors = {};

  if (result.success) {
    return errors;
  }

  for (const issue of result.error.issues) {
    const field = String(issue.path[0]);

    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }

  return errors;
}


function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}


function validateProfile(
  fields: ProfileFields,
  role: Role,
): FieldErrors {
  const schema = role === "player" ? playerSchema : organizerSchema;

  return toFieldErrors(schema.safeParse(fields));
}


function validateRegistration(
  username: string,
  password: string,
  fields: ProfileFields,
  role: Role,
): FieldErrors {
  const accountErrors = toFieldErrors(
    accountSchema.safeParse({ username, password }),
  );
  const profileErrors = validateProfile(fields, role);

  return { ...accountErrors, ...profileErrors };
}


function validateTournament(
  name: string,
  handsPerMatch: string,
  prizePool: string,
): FieldErrors {
  return toFieldErrors(
    tournamentSchema.safeParse({ name, handsPerMatch, prizePool }),
  );
}

export type { FieldErrors };
export { hasErrors, validateProfile, validateRegistration, validateTournament };
