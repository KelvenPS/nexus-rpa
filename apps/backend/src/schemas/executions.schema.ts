import { z } from "zod";

export const triggerExecutionSchema = z.object({
  agentName: z.string().optional(),
  mode: z.enum(["simulate", "queue"]).default("simulate"),
});

export type TriggerExecutionInput = z.infer<typeof triggerExecutionSchema>;
