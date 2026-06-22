import { z } from "zod";

export const heartbeatSchema = z.object({
  name: z.string().min(1, "Nome do agent é obrigatório."),
  hostname: z.string().min(1, "Hostname é obrigatório."),
  version: z.string().optional(),
  os: z.string().optional(),
  arch: z.string().optional(),
  cpuUsage: z.number().optional(),
  memoryUsage: z.number().optional(),
  totalMemoryMb: z.number().optional(),
  freeMemoryMb: z.number().optional(),
  capabilities: z.array(z.string()).optional(),
});

export type HeartbeatInput = z.infer<typeof heartbeatSchema>;
