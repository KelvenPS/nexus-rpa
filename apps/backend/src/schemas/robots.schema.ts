import { z } from "zod";
import { RobotStatus } from "@prisma/client";

export const createRobotSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres."),
  slug: z.string().min(2, "Slug deve ter no mínimo 2 caracteres.").regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífens."),
  description: z.string().optional(),
  environment: z.string().optional(),
});

export const updateRobotSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().optional(),
  environment: z.string().optional(),
  status: z.nativeEnum(RobotStatus).optional(),
});

export type CreateRobotInput = z.infer<typeof createRobotSchema>;
export type UpdateRobotInput = z.infer<typeof updateRobotSchema>;
