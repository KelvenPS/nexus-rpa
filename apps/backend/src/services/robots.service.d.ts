import { RobotStatus } from "@prisma/client";
export declare class RobotsService {
    static listRobots(): Promise<{
        totalFlows: number;
        totalExecutions: number;
        _count: {
            flows: number;
            executions: number;
        };
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        status: import(".prisma/client").$Enums.RobotStatus;
        environment: string;
        createdById: string | null;
    }[]>;
    static getRobotById(id: string): Promise<{
        totalFlows: number;
        totalExecutions: number;
        _count: {
            flows: number;
            executions: number;
        };
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        status: import(".prisma/client").$Enums.RobotStatus;
        environment: string;
        createdById: string | null;
    }>;
    static getRobotBySlug(slug: string): Promise<{
        totalFlows: number;
        totalExecutions: number;
        _count: {
            flows: number;
            executions: number;
        };
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        status: import(".prisma/client").$Enums.RobotStatus;
        environment: string;
        createdById: string | null;
    }>;
    static createRobot(data: {
        name: string;
        slug: string;
        description?: string;
        environment?: string;
        createdById?: string;
    }): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        status: import(".prisma/client").$Enums.RobotStatus;
        environment: string;
        createdById: string | null;
    }>;
    static updateRobot(id: string, data: {
        name?: string;
        slug?: string;
        description?: string;
        environment?: string;
        status?: RobotStatus;
    }): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        status: import(".prisma/client").$Enums.RobotStatus;
        environment: string;
        createdById: string | null;
    }>;
    static deleteRobot(id: string): Promise<{
        success: boolean;
    }>;
}
//# sourceMappingURL=robots.service.d.ts.map