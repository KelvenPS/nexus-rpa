import { prisma } from "../lib/prisma";
import { validateActionConfig } from "../domain/actions/validators";
import { ExecutionStatus, ExecutionLogStatus } from "@prisma/client";
export class ExecutionsService {
    static async listExecutionsByRobot(robotId) {
        return prisma.execution.findMany({
            where: { robotId },
            orderBy: { createdAt: "desc" },
            take: 50,
        });
    }
    static async getExecutionById(id) {
        const execution = await prisma.execution.findUnique({
            where: { id },
            include: {
                logs: { orderBy: { createdAt: "asc" } },
            },
        });
        if (!execution)
            throw new Error("Execução não encontrada.");
        return execution;
    }
    static async getExecutionLogs(executionId) {
        return prisma.executionLog.findMany({
            where: { executionId },
            orderBy: { createdAt: "asc" },
        });
    }
    static async triggerExecution(flowId, agentName = "SRV-RPA") {
        const flow = await prisma.flow.findUnique({
            where: { id: flowId },
            include: { robot: true },
        });
        if (!flow)
            throw new Error("Fluxo não encontrado.");
        const nodes = Array.isArray(flow.nodesJson) ? flow.nodesJson : [];
        if (nodes.length === 0) {
            throw new Error("Não é possível executar um fluxo vazio.");
        }
        // 1. Criar a execução com status RUNNING
        const execution = await prisma.execution.create({
            data: {
                robotId: flow.robotId,
                flowId: flow.id,
                status: ExecutionStatus.RUNNING,
                agentName,
                startedAt: new Date(),
            },
        });
        // 2. Registrar log de início
        await prisma.executionLog.create({
            data: {
                executionId: execution.id,
                status: ExecutionLogStatus.INFO,
                message: "Execução iniciada pelo sistema.",
                startedAt: new Date(),
                finishedAt: new Date(),
                durationMs: 0,
            },
        });
        // Executar simulação
        const startTime = Date.now();
        let hasError = false;
        let errorMsg = "";
        try {
            for (const node of nodes) {
                const nodeStartTime = Date.now();
                const actionType = node.data?.actionType || "unknown";
                const nodeTitle = node.data?.title || "Nó Desconhecido";
                // Registrar log de início da ação
                const actionLog = await prisma.executionLog.create({
                    data: {
                        executionId: execution.id,
                        nodeId: node.id,
                        nodeTitle,
                        actionType,
                        status: ExecutionLogStatus.INFO,
                        message: `Iniciando ação: ${nodeTitle}`,
                        inputJson: node.data?.config || {},
                        startedAt: new Date(),
                    },
                });
                // Validar configuração
                const validation = validateActionConfig(actionType, node.data?.config || {});
                if (!validation.valid) {
                    hasError = true;
                    errorMsg = `Erro na validação do nó '${nodeTitle}' (${actionType}): ${validation.errors.join(", ")}`;
                    await prisma.executionLog.update({
                        where: { id: actionLog.id },
                        data: {
                            status: ExecutionLogStatus.ERROR,
                            message: `Falha na validação: ${validation.errors.join(", ")}`,
                            finishedAt: new Date(),
                            durationMs: Date.now() - nodeStartTime,
                        },
                    });
                    break; // Interrompe a execução
                }
                // Simular o delay de execução da ação
                await new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * 400) + 100));
                // Registrar log de sucesso da ação
                await prisma.executionLog.update({
                    where: { id: actionLog.id },
                    data: {
                        status: ExecutionLogStatus.SUCCESS,
                        message: `Ação concluída com sucesso.`,
                        outputJson: { success: true },
                        finishedAt: new Date(),
                        durationMs: Date.now() - nodeStartTime,
                    },
                });
                // Verificar se foi cancelado no meio do caminho
                const currentExecState = await prisma.execution.findUnique({
                    where: { id: execution.id },
                    select: { status: true },
                });
                if (currentExecState?.status === ExecutionStatus.CANCELLED) {
                    hasError = true;
                    errorMsg = "Execução cancelada pelo usuário.";
                    break;
                }
            }
        }
        catch (e) {
            hasError = true;
            errorMsg = e.message || "Erro inesperado durante a execução.";
        }
        const totalDurationMs = Date.now() - startTime;
        const finalStatus = hasError ? ExecutionStatus.ERROR : ExecutionStatus.SUCCESS;
        // Registrar log final
        await prisma.executionLog.create({
            data: {
                executionId: execution.id,
                status: hasError ? ExecutionLogStatus.ERROR : ExecutionLogStatus.SUCCESS,
                message: hasError ? `Execução interrompida: ${errorMsg}` : "Execução finalizada com sucesso.",
                startedAt: new Date(),
                finishedAt: new Date(),
                durationMs: 0,
            },
        });
        // Atualizar registro final de Execução
        const updatedExecution = await prisma.execution.update({
            where: { id: execution.id },
            data: {
                status: finalStatus,
                finishedAt: new Date(),
                durationMs: totalDurationMs,
                errorMessage: hasError ? errorMsg : null,
            },
        });
        return updatedExecution;
    }
    static async cancelExecution(id) {
        const execution = await prisma.execution.findUnique({ where: { id } });
        if (!execution)
            throw new Error("Execução não encontrada.");
        if (execution.status !== ExecutionStatus.RUNNING && execution.status !== ExecutionStatus.QUEUED) {
            throw new Error("Apenas execuções em andamento ou na fila podem ser canceladas.");
        }
        // Registrar log de cancelamento
        await prisma.executionLog.create({
            data: {
                executionId: id,
                status: ExecutionLogStatus.WARNING,
                message: "Solicitação de cancelamento enviada pelo usuário.",
                startedAt: new Date(),
                finishedAt: new Date(),
                durationMs: 0,
            },
        });
        return prisma.execution.update({
            where: { id },
            data: {
                status: ExecutionStatus.CANCELLED,
                finishedAt: new Date(),
            },
        });
    }
}
//# sourceMappingURL=executions.service.js.map