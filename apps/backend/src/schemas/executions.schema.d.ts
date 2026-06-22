import { z } from "zod";
export declare const triggerExecutionSchema: z.ZodObject<{
    agentName: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    agentName?: string | undefined;
}, {
    agentName?: string | undefined;
}>;
export type TriggerExecutionInput = z.infer<typeof triggerExecutionSchema>;
//# sourceMappingURL=executions.schema.d.ts.map