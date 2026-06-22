import { z } from "zod";
export declare const createRobotSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    environment: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    slug: string;
    description?: string | undefined;
    environment?: string | undefined;
}, {
    name: string;
    slug: string;
    description?: string | undefined;
    environment?: string | undefined;
}>;
export declare const updateRobotSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    environment: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodNativeEnum<{
        ACTIVE: "ACTIVE";
        INACTIVE: "INACTIVE";
        DRAFT: "DRAFT";
    }>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    slug?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "INACTIVE" | "DRAFT" | undefined;
    environment?: string | undefined;
}, {
    name?: string | undefined;
    slug?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "INACTIVE" | "DRAFT" | undefined;
    environment?: string | undefined;
}>;
export type CreateRobotInput = z.infer<typeof createRobotSchema>;
export type UpdateRobotInput = z.infer<typeof updateRobotSchema>;
//# sourceMappingURL=robots.schema.d.ts.map