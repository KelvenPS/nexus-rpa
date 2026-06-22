import { z } from "zod";
export declare const saveFlowSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    version: z.ZodOptional<z.ZodString>;
    nodesJson: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
    edgesJson: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
    status: z.ZodOptional<z.ZodNativeEnum<{
        DRAFT: "DRAFT";
        PUBLISHED: "PUBLISHED";
        ARCHIVED: "ARCHIVED";
    }>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED" | undefined;
    version?: string | undefined;
    nodesJson?: any[] | undefined;
    edgesJson?: any[] | undefined;
}, {
    name?: string | undefined;
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED" | undefined;
    version?: string | undefined;
    nodesJson?: any[] | undefined;
    edgesJson?: any[] | undefined;
}>;
export type SaveFlowInput = z.infer<typeof saveFlowSchema>;
//# sourceMappingURL=flows.schema.d.ts.map