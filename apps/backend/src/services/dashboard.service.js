import { prisma } from "../lib/prisma";
import { RobotStatus, ExecutionStatus, AgentStatus } from "@prisma/client";
export class DashboardService {
    static async getSummary() {
        // 1. Robôs
        const robotsTotal = await prisma.robot.count();
        const robotsActive = await prisma.robot.count({
            where: { status: RobotStatus.ACTIVE },
        });
        // 2. Execuções de hoje
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const executionsToday = await prisma.execution.count({
            where: {
                createdAt: {
                    gte: startOfToday,
                },
            },
        });
        // 3. Taxa de sucesso (geral, para dar um indicador mais estável, ou hoje)
        const totalExecutions = await prisma.execution.count();
        let successRate = 0;
        if (totalExecutions > 0) {
            const successfulExecutions = await prisma.execution.count({
                where: { status: ExecutionStatus.SUCCESS },
            });
            successRate = Math.round((successfulExecutions / totalExecutions) * 100);
        }
        // 4. Duração média (geral, das finalizadas com sucesso/erro)
        const durationAggregate = await prisma.execution.aggregate({
            where: {
                durationMs: { not: null },
            },
            _avg: {
                durationMs: true,
            },
        });
        const averageDurationMs = durationAggregate._avg.durationMs ? Math.round(durationAggregate._avg.durationMs) : 0;
        // 5. Agents online
        const agentsOnline = await prisma.agent.count({
            where: { status: AgentStatus.ONLINE },
        });
        return {
            robotsTotal,
            robotsActive,
            executionsToday,
            successRate,
            averageDurationMs,
            agentsOnline,
        };
    }
}
//# sourceMappingURL=dashboard.service.js.map