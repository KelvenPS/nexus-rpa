import { ActionCategory } from "@prisma/client";
import type { ActionType } from "./action-types";
export type RegistryEntry = {
    type: ActionType | string;
    name: string;
    category: ActionCategory;
    description: string;
    defaultConfig: Record<string, any>;
    requiredConfigFields: string[];
    outputKeys: string[];
    canRunIn: ("server" | "agent")[];
    riskLevel: "low" | "medium" | "high";
};
export declare const actionRegistry: RegistryEntry[];
//# sourceMappingURL=action-registry.d.ts.map