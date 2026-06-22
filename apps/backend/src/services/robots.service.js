import { prisma } from "../lib/prisma";
import { RobotStatus } from "@prisma/client";
export class RobotsService {
    static async listRobots() {
        const robots = await prisma.robot.findMany({
            include: {
                _count: {
                    select: {
                        flows: true,
                        executions: true,
                    },
                },
            },
            orderBy: { updatedAt: "desc" },
        });
        return robots.map((robot) => ({
            ...robot,
            totalFlows: robot._count.flows,
            totalExecutions: robot._count.executions,
        }));
    }
    static async getRobotById(id) {
        const robot = await prisma.robot.findFirst({
            where: {
                OR: [{ id }, { slug: id }],
            },
            include: {
                _count: {
                    select: {
                        flows: true,
                        executions: true,
                    },
                },
            },
        });
        if (!robot)
            throw new Error("Robô não encontrado.");
        return {
            ...robot,
            totalFlows: robot._count.flows,
            totalExecutions: robot._count.executions,
        };
    }
    static async getRobotBySlug(slug) {
        const robot = await prisma.robot.findUnique({
            where: { slug },
            include: {
                _count: {
                    select: {
                        flows: true,
                        executions: true,
                    },
                },
            },
        });
        if (!robot)
            throw new Error("Robô não encontrado.");
        return {
            ...robot,
            totalFlows: robot._count.flows,
            totalExecutions: robot._count.executions,
        };
    }
    static async createRobot(data) {
        // Verificar slug único
        const existing = await prisma.robot.findUnique({ where: { slug: data.slug } });
        if (existing)
            throw new Error("Um robô com este slug já existe.");
        let createdById = data.createdById;
        if (!createdById) {
            const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
            createdById = admin?.id;
        }
        const insertData = {
            name: data.name,
            slug: data.slug,
            environment: data.environment || "development",
            status: RobotStatus.DRAFT,
        };
        if (data.description !== undefined)
            insertData.description = data.description;
        if (createdById !== undefined)
            insertData.createdById = createdById;
        const robot = await prisma.robot.create({
            data: insertData,
        });
        // Criar flow vazio automaticamente
        await prisma.flow.create({
            data: {
                robotId: robot.id,
                name: "Fluxo principal",
                version: "1.0.0",
                status: "DRAFT",
                nodesJson: [],
                edgesJson: [],
            },
        });
        return robot;
    }
    static async updateRobot(id, data) {
        if (data.slug) {
            const existing = await prisma.robot.findUnique({ where: { slug: data.slug } });
            if (existing && existing.id !== id) {
                throw new Error("Um robô com este slug já existe.");
            }
        }
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.slug !== undefined)
            updateData.slug = data.slug;
        if (data.description !== undefined)
            updateData.description = data.description;
        if (data.environment !== undefined)
            updateData.environment = data.environment;
        if (data.status !== undefined)
            updateData.status = data.status;
        try {
            return await prisma.robot.update({
                where: { id },
                data: updateData,
            });
        }
        catch (e) {
            throw new Error("Robô não encontrado.");
        }
    }
    static async deleteRobot(id) {
        try {
            await prisma.robot.delete({ where: { id } });
            return { success: true };
        }
        catch (e) {
            throw new Error("Robô não encontrado ou não pôde ser excluído.");
        }
    }
}
//# sourceMappingURL=robots.service.js.map