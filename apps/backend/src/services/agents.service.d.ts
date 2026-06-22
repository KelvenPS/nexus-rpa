export declare class AgentsService {
    static listAgents(): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.AgentStatus;
        version: string | null;
        hostname: string;
        os: string | null;
        arch: string | null;
        cpuUsage: number | null;
        memoryUsage: number | null;
        totalMemoryMb: number | null;
        freeMemoryMb: number | null;
        capabilitiesJson: import("@prisma/client/runtime/library").JsonValue | null;
        lastHeartbeatAt: Date | null;
    }[]>;
    static getAgentById(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.AgentStatus;
        version: string | null;
        hostname: string;
        os: string | null;
        arch: string | null;
        cpuUsage: number | null;
        memoryUsage: number | null;
        totalMemoryMb: number | null;
        freeMemoryMb: number | null;
        capabilitiesJson: import("@prisma/client/runtime/library").JsonValue | null;
        lastHeartbeatAt: Date | null;
    }>;
    static heartbeat(data: {
        name: string;
        hostname: string;
        version?: string;
        os?: string;
        arch?: string;
        cpuUsage?: number;
        memoryUsage?: number;
        totalMemoryMb?: number;
        freeMemoryMb?: number;
        capabilities?: string[];
    }): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.AgentStatus;
        version: string | null;
        hostname: string;
        os: string | null;
        arch: string | null;
        cpuUsage: number | null;
        memoryUsage: number | null;
        totalMemoryMb: number | null;
        freeMemoryMb: number | null;
        capabilitiesJson: import("@prisma/client/runtime/library").JsonValue | null;
        lastHeartbeatAt: Date | null;
    }>;
}
//# sourceMappingURL=agents.service.d.ts.map