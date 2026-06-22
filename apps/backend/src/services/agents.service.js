import { prisma } from "../lib/prisma";
import { AgentStatus } from "@prisma/client";
export class AgentsService {
    static async listAgents() {
        return prisma.agent.findMany({
            orderBy: { updatedAt: "desc" },
        });
    }
    static async getAgentById(id) {
        const agent = await prisma.agent.findUnique({
            where: { id },
        });
        if (!agent)
            throw new Error("Agent não encontrado.");
        return agent;
    }
    static async heartbeat(data) {
        const updateData = {
            name: data.name,
            status: AgentStatus.ONLINE,
            capabilitiesJson: data.capabilities || [],
            lastHeartbeatAt: new Date(),
        };
        if (data.version !== undefined)
            updateData.version = data.version;
        if (data.os !== undefined)
            updateData.os = data.os;
        if (data.arch !== undefined)
            updateData.arch = data.arch;
        if (data.cpuUsage !== undefined)
            updateData.cpuUsage = data.cpuUsage;
        if (data.memoryUsage !== undefined)
            updateData.memoryUsage = data.memoryUsage;
        if (data.totalMemoryMb !== undefined)
            updateData.totalMemoryMb = data.totalMemoryMb;
        if (data.freeMemoryMb !== undefined)
            updateData.freeMemoryMb = data.freeMemoryMb;
        const createData = {
            name: data.name,
            hostname: data.hostname,
            status: AgentStatus.ONLINE,
            capabilitiesJson: data.capabilities || [],
            lastHeartbeatAt: new Date(),
        };
        if (data.version !== undefined)
            createData.version = data.version;
        if (data.os !== undefined)
            createData.os = data.os;
        if (data.arch !== undefined)
            createData.arch = data.arch;
        if (data.cpuUsage !== undefined)
            createData.cpuUsage = data.cpuUsage;
        if (data.memoryUsage !== undefined)
            createData.memoryUsage = data.memoryUsage;
        if (data.totalMemoryMb !== undefined)
            createData.totalMemoryMb = data.totalMemoryMb;
        if (data.freeMemoryMb !== undefined)
            createData.freeMemoryMb = data.freeMemoryMb;
        const agent = await prisma.agent.upsert({
            where: { hostname: data.hostname },
            update: updateData,
            create: createData,
        });
        return agent;
    }
}
//# sourceMappingURL=agents.service.js.map