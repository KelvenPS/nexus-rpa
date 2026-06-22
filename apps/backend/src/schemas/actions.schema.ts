import { z } from "zod";

export const validateActionSchema = z.object({
  type: z.string().min(1, "O tipo da ação é obrigatório."),
  config: z.record(z.any()),
});

export type ValidateActionInput = z.infer<typeof validateActionSchema>;
