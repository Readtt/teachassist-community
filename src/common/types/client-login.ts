import { z } from "zod";

export const loginSchema = z.object({
  studentId: z.string().regex(/^\d{9}$/, {
    message: "Enter your 9-digit student number.",
  }),
  password: z.string().min(1, {
    message: "Enter your Teachassist password.",
  }),
});
