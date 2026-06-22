import { prisma } from "../lib/prisma";
import { validateActionConfig } from "../domain/actions/validators";
import { FlowStatus } from "@prisma/client";
export class FlowsService {
    static async listFlowsByRobot(robotId) {
        const robot = await prisma.robot.findFirst({
            where: { OR: [{ id: robotId }, { slug: robotId }] }
        });
        if (!robot)
            throw new Error("Robô não encontrado.");
        return prisma.flow.findMany({
            where: { robotId: robot.id },
            orderBy: { createdAt: "desc" },
        });
    }
    static async getFlowById(id) {
        const flow = await prisma.flow.findUnique({
            where: { id },
        });
        if (!flow)
            throw new Error("Fluxo não encontrado.");
        return flow;
    }
    static async createFlow(robotId, data) {
        const robot = await prisma.robot.findFirst({
            where: { OR: [{ id: robotId }, { slug: robotId }] }
        });
        if (!robot)
            throw new Error("Robô não encontrado.");
        return prisma.flow.create({
            data: {
                robotId: robot.id,
                name: data.name,
                version: data.version || "1.0.0",
                status: FlowStatus.DRAFT,
                nodesJson: data.nodesJson || [],
                edgesJson: data.edgesJson || [],
            },
        });
    }
    static async updateFlow(id, data) {
        const nodes = Array.isArray(data.nodesJson) ? data.nodesJson : undefined;
        // Validar nós se fornecidos
        if (nodes) {
            for (const node of nodes) {
                if (!node.id || !node.type || !node.data?.actionType) {
                    throw new Error(`Nó inválido detectado. Falta 'id', 'type' ou 'actionType' em um dos blocos.`);
                }
                const actionType = node.data.actionType;
                const config = node.data.config || {};
                const validation = validateActionConfig(actionType, config);
                if (!validation.valid) {
                    throw new Error(`Erro de validação no nó '${node.data.title || node.id}' (${actionType}): ${validation.errors.join(", ")}`);
                }
            }
        }
        try {
            const updateData = {};
            if (data.name !== undefined)
                updateData.name = data.name;
            if (data.version !== undefined)
                updateData.version = data.version;
            if (nodes !== undefined)
                updateData.nodesJson = nodes;
            if (data.edgesJson !== undefined)
                updateData.edgesJson = data.edgesJson;
            if (data.status !== undefined)
                updateData.status = data.status;
            return await prisma.flow.update({
                where: { id },
                data: updateData,
            });
        }
        catch (e) {
            throw new Error(e.message || "Fluxo não encontrado.");
        }
    }
    static async publishFlow(id) {
        const flow = await prisma.flow.findUnique({ where: { id } });
        if (!flow)
            throw new Error("Fluxo não encontrado.");
        // Validar nós antes de publicar
        const nodes = Array.isArray(flow.nodesJson) ? flow.nodesJson : [];
        if (nodes.length === 0) {
            throw new Error("Não é possível publicar um fluxo vazio.");
        }
        for (const node of nodes) {
            const validation = validateActionConfig(node.data?.actionType, node.data?.config || {});
            if (!validation.valid) {
                throw new Error(`O fluxo contém ações inválidas e não pode ser publicado: Nó '${node.data?.title || node.id}' falhou na validação.`);
            }
        }
        return prisma.flow.update({
            where: { id },
            data: {
                status: FlowStatus.PUBLISHED,
                publishedAt: new Date(),
            },
        });
    }
}
//# sourceMappingURL=flows.service.js.map