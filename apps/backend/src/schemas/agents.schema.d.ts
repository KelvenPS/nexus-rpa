import { z } from "zod";
export declare const heartbeatSchema: z.ZodObject<{
    name: z.ZodString;
    hostname: z.ZodString;
    version: z.ZodOptional<z.ZodString>;
    os: z.ZodOptional<z.ZodString>;
    arch: z.ZodOptional<z.ZodString>;
    cpuUsage: z.ZodOptional<z.ZodNumber>;
    memoryUsage: z.ZodOptional<z.ZodNumber>;
    totalMemoryMb: z.ZodOptional<z.ZodNumber>;
    freeMemoryMb: z.ZodOptional<z.ZodNumber>;
    capabilities: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name: string;
    hostname: string;
    version?: string | undefined;
    os?: string | undefined;
    arch?: string | undefined;
    cpuUsage?: number | undefined;
    memoryUsage?: number | undefined;
    totalMemoryMb?: number | undefined;
    freeMemoryMb?: number | undefined;
    capabilities?: string[] | undefined;
}, {
    name: string;
    hostname: string;
    version?: string | undefined;
    os?: string | undefined;
    arch?: string | undefined;
    cpuUsage?: number | undefined;
    memoryUsage?: number | undefined;
    totalMemoryMb?: number | undefined;
    freeMemoryMb?: number | undefined;
    capabilities?: string[] | undefined;
}>;
export type HeartbeatInput = z.infer<typeof heartbeatSchema>;
//# sourceMappingURL=agents.schema.d.ts.map