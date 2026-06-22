import { FlowStatus } from "@prisma/client";
export declare class FlowsService {
    static listFlowsByRobot(robotId: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.FlowStatus;
        robotId: string;
        version: string;
        nodesJson: import("@prisma/client/runtime/library").JsonValue;
        edgesJson: import("@prisma/client/runtime/library").JsonValue;
        publishedAt: Date | null;
    }[]>;
    static getFlowById(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.FlowStatus;
        robotId: string;
        version: string;
        nodesJson: import("@prisma/client/runtime/library").JsonValue;
        edgesJson: import("@prisma/client/runtime/library").JsonValue;
        publishedAt: Date | null;
    }>;
    static createFlow(robotId: string, data: {
        name: string;
        version?: string;
        nodesJson?: any;
        edgesJson?: any;
    }): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.FlowStatus;
        robotId: string;
        version: string;
        nodesJson: import("@prisma/client/runtime/library").JsonValue;
        edgesJson: import("@prisma/client/runtime/library").JsonValue;
        publishedAt: Date | null;
    }>;
    static updateFlow(id: string, data: {
        name?: string;
        version?: string;
        nodesJson?: any;
        edgesJson?: any;
        status?: FlowStatus;
    }): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.FlowStatus;
        robotId: string;
        version: string;
        nodesJson: import("@prisma/client/runtime/library").JsonValue;
        edgesJson: import("@prisma/client/runtime/library").JsonValue;
        publishedAt: Date | null;
    }>;
    static publishFlow(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.FlowStatus;
        robotId: string;
        version: string;
        nodesJson: import("@prisma/client/runtime/library").JsonValue;
        edgesJson: import("@prisma/client/runtime/library").JsonValue;
        publishedAt: Date | null;
    }>;
}
//# sourceMappingURL=flows.service.d.ts.map