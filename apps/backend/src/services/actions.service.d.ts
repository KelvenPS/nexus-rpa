export declare class ActionsService {
    static listActions(): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        type: string;
        category: import(".prisma/client").$Enums.ActionCategory;
        icon: string | null;
        defaultConfig: import("@prisma/client/runtime/library").JsonValue | null;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        isEnabled: boolean;
    }[]>;
    static getActionByType(type: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        type: string;
        category: import(".prisma/client").$Enums.ActionCategory;
        icon: string | null;
        defaultConfig: import("@prisma/client/runtime/library").JsonValue | null;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        isEnabled: boolean;
    }>;
    static validateAction(type: string, config: any): {
        valid: boolean;
        errors: string[];
    };
}
//# sourceMappingURL=actions.service.d.ts.map