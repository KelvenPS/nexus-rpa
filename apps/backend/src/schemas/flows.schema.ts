import { z } from "zod";
import { FlowStatus } from "@prisma/client";

export const saveFlowSchema = z.object({
  name: z.string().min(1).optional(),
  version: z.string().optional(),
  nodesJson: z.array(z.any()).optional(),
  edgesJson: z.array(z.any()).optional(),
  status: z.nativeEnum(FlowStatus).optional(),
});

export type SaveFlowInput = z.infer<typeof saveFlowSchema>;
