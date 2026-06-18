import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../plugins/prisma";
import { validateActionConfig } from "../domain/actions/validators";

export const executionRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/robot/:robotId", async (request) => {
    const { robotId } = request.params as { robotId: string };
    return prisma.execution.findMany({
      where: { robotId },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
  });

  fastify.post("/flow/:flowId", async (request, reply) => {
    const { flowId } = request.params as { flowId: string };
    const { agentName } = request.body as any || { agentName: "SRV-RPA" };

    const flow = await prisma.flow.findUnique({ where: { id: flowId } });
    if (!flow) return reply.status(404).send({ error: "Flow not found" });

    const nodes = Array.isArray(flow.nodesJson) ? flow.nodesJson : [];
    if (nodes.length === 0) {
      return reply.status(400).send({ error: "Não é possível executar um fluxo vazio." });
    }

    // 1. Criar Execution com status RUNNING
    const execution = await prisma.execution.create({
      data: {
        robotId: flow.robotId,
        flowId: flow.id,
        status: "RUNNING",
        agentName,
        startedAt: new Date(),
      }
    });

    await prisma.executionLog.create({
      data: {
        executionId: execution.id,
        status: "INFO",
        message: "Execução iniciada pelo sistema.",
      }
    });

    const executionStartTime = Date.now();
    let hasError = false;

    // 4. Percorrer nodes (simples array loop por enquanto em vez de grafo complexo)
    for (const node of nodes) {
      const nodeStart = Date.now();
      const actionType = node.data?.actionType || "unknown";
      
      await prisma.executionLog.create({
        data: {
          executionId: execution.id,
          nodeId: node.id,
          nodeTitle: node.data?.title || "Nó Desconhecido",
          actionType,
          status: "INFO",
          message: `Iniciando ação: ${node.data?.title || actionType}`,
        }
      });

      // Validar
      const validation = validateActionConfig(actionType, node.data?.config || {});
      if (!validation.valid) {
        hasError = true;
        await prisma.executionLog.create({
          data: {
            executionId: execution.id,
            nodeId: node.id,
            nodeTitle: node.data?.title,
            actionType,
            status: "ERROR",
            message: `Falha na validação: ${validation.errors.join(", ")}`,
            durationMs: Date.now() - nodeStart,
          }
        });
        break; // Para a execução
      }

      // Simular tempo da ação real
      await new Promise(res => setTimeout(res, Math.floor(Math.random() * 800) + 200));

      await prisma.executionLog.create({
        data: {
          executionId: execution.id,
          nodeId: node.id,
          nodeTitle: node.data?.title,
          actionType,
          status: "SUCCESS",
          message: `Ação concluída com sucesso.`,
          durationMs: Date.now() - nodeStart,
        }
      });
    }

    // 6. Finalizar
    const totalDurationMs = Date.now() - executionStartTime;
    
    await prisma.executionLog.create({
      data: {
        executionId: execution.id,
        status: hasError ? "ERROR" : "SUCCESS",
        message: hasError ? "Execução interrompida com erros." : "Execução finalizada com sucesso.",
      }
    });

    const finalExecution = await prisma.execution.update({
      where: { id: execution.id },
      data: {
        status: hasError ? "ERROR" : "SUCCESS",
        finishedAt: new Date(),
        durationMs: totalDurationMs,
        errorMessage: hasError ? "Falha na validação de ações do fluxo." : null,
      }
    });

    return reply.status(201).send(finalExecution);
  });

  fastify.get("/:executionId", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    const execution = await prisma.execution.findUnique({
      where: { id: executionId },
      include: { logs: { orderBy: { createdAt: 'asc' } } }
    });
    if (!execution) return reply.status(404).send({ error: "Execution not found" });
    return execution;
  });
  
  fastify.get("/:executionId/logs", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    const logs = await prisma.executionLog.findMany({
      where: { executionId },
      orderBy: { createdAt: 'asc' }
    });
    return logs;
  });
};
