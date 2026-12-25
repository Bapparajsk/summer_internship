import { z } from "zod";

export const quizHistoryQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  cursor: z.string().base64url().optional(),
}).strict();
