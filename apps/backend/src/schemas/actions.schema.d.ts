import { z } from "zod";
export declare const validateActionSchema: z.ZodObject<{
    type: z.ZodString;
    config: z.ZodRecord<z.ZodString, z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    type: string;
    config: Record<string, any>;
}, {
    type: string;
    config: Record<string, any>;
}>;
export type ValidateActionInput = z.infer<typeof validateActionSchema>;
//# sourceMappingURL=actions.schema.d.ts.map