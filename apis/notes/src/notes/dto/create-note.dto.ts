import { z } from "zod";

export const createNoteSchema = z.object({
  title: z.string().trim().min(1),
  content: z.string(),
})

export type CreateNoteDto = z.infer<typeof createNoteSchema>;
