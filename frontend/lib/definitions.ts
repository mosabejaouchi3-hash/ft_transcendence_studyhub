import * as z from "zod";
import { isEmail } from "class-validator";

export type LoginState =
  | {
    errors?: {
      email?: string[];
      password?: string[];
    };
    values?: {
      email: string;
    };
    message?: string;
  }
  | undefined;

export const LoginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, { error: "Email must be 254 characters or fewer." })
    .refine((v) => isEmail(v), { error: "Please enter a valid email." }),
  password: z
    .string()
    .min(6, { error: "must be at least 6 characters long" })
    .max(64, { error: "must be at most 64 characters long" })
});

export type registerState =
  | {
    errors?: {
      fullname?: string[];
      username?: string[];
      email?: string[];
      password?: string[];
    };
    values?: {
      fullname: string;
      username: string;
      email: string;
    };
    message?: string;
  }
  | undefined;

export const RegisterFormSchema = z.object({
  fullname: z
    .string()
    .trim()
    .min(2, { error: "must be at least 2 characters long" })
    .max(100, { error: "must be at most 100 characters long" }),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, { error: "must be at least 3 characters long" })
    .max(50, { error: "must be at most 50 characters long" })
    .regex(/^[a-z0-9_]+$/, { error: "Username can only contain lowercase letters, numbers and underscores." }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, { error: "Email must be 254 characters or fewer." })
    .refine((v) => isEmail(v), { error: "Please enter a valid email." }),
  password: z
    .string()
    .min(6, { error: "must be at least 6 characters long" })
    .max(64, { error: "must be at most 64 characters long" })
    .regex(/[a-zA-Z]/, { error: "must contain at least one letter." })
    .regex(/[0-9]/, { error: "must contain at least one number." })
});
