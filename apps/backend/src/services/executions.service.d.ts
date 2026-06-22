export declare class ExecutionsService {
    static listExecutionsByRobot(robotId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ExecutionStatus;
        robotId: string;
        flowId: string;
        agentId: string | null;
        agentName: string | null;
        startedAt: Date | null;
        finishedAt: Date | null;
        durationMs: number | null;
        errorMessage: string | null;
    }[]>;
    static getExecutionById(id: string): Promise<{
        logs: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ExecutionLogStatus;
            message: string;
            startedAt: Date | null;
            finishedAt: Date | null;
            durationMs: number | null;
            executionId: string;
            nodeId: string | null;
            nodeTitle: string | null;
            actionType: string | null;
            inputJson: import("@prisma/client/runtime/library").JsonValue | null;
            outputJson: import("@prisma/client/runtime/library").JsonValue | null;
            screenshotUrl: string | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ExecutionStatus;
        robotId: string;
        flowId: string;
        agentId: string | null;
        agentName: string | null;
        startedAt: Date | null;
        finishedAt: Date | null;
        durationMs: number | null;
        errorMessage: string | null;
    }>;
    static getExecutionLogs(executionId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ExecutionLogStatus;
        message: string;
        startedAt: Date | null;
        finishedAt: Date | null;
        durationMs: number | null;
        executionId: string;
        nodeId: string | null;
        nodeTitle: string | null;
        actionType: string | null;
        inputJson: import("@prisma/client/runtime/library").JsonValue | null;
        outputJson: import("@prisma/client/runtime/library").JsonValue | null;
        screenshotUrl: string | null;
    }[]>;
    static triggerExecution(flowId: string, agentName?: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ExecutionStatus;
        robotId: string;
        flowId: string;
        agentId: string | null;
        agentName: string | null;
        startedAt: Date | null;
        finishedAt: Date | null;
        durationMs: number | null;
        errorMessage: string | null;
    }>;
    static cancelExecution(id: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ExecutionStatus;
        robotId: string;
        flowId: string;
        agentId: string | null;
        agentName: string | null;
        startedAt: Date | null;
        finishedAt: Date | null;
        durationMs: number | null;
        errorMessage: string | null;
    }>;
}
//# sourceMappingURL=executions.service.d.ts.map