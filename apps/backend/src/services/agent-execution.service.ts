import { prisma } from "../lib/prisma";
import { ExecutionStatus, ExecutionLogStatus } from "@prisma/client";

async function resolveNodeCredentials(execution: any): Promise<any> {
  const nodes: any[] = Array.isArray(execution.flow?.nodesJson)
    ? execution.flow.nodesJson
    : [];

  const resolvedNodes = await Promise.all(
    nodes.map(async (node: any) => {
      const config = node.data?.config;
      if (!config?.credentialId || typeof config.credentialId !== "string") return node;

      const cred = await prisma.credential.findUnique({
        where: { id: config.credentialId },
      });
      if (!cred) return node;

      const { credentialId: _removed, ...restConfig } = config;
      return {
        ...node,
        data: {
          ...node.data,
          config: {
            ...restConfig,
            credentialValue: cred.encryptedValue,
            _credentialName: cred.name,
          },
        },
      };
    })
  );

  return {
    ...execution,
    flow: { ...execution.flow, nodesJson: resolvedNodes },
  };
}

export class AgentExecutionService {
  static async getNextExecution(hostname: string) {
    const agent = await prisma.agent.findUnique({ where: { hostname } });

    const execution = await prisma.execution.findFirst({
      where: { status: ExecutionStatus.QUEUED },
      orderBy: { createdAt: "asc" },
      include: {
        flow: { select: { id: true, name: true, nodesJson: true, edgesJson: true } },
        robot: { select: { id: true, name: true } },
      },
    });

    if (!execution) return { data: null };

    const updated = await prisma.execution.update({
      where: { id: execution.id },
      data: {
        status: ExecutionStatus.RUNNING,
        startedAt: new Date(),
        agentId: agent?.id ?? null,
        agentName: agent?.name ?? hostname,
      },
      include: {
        flow: { select: { id: true, name: true, nodesJson: true, edgesJson: true } },
        robot: { select: { id: true, name: true } },
      },
    });

    const resolved = await resolveNodeCredentials(updated);
    return { data: resolved };
  }

  static async updateStatus(executionId: string, status: string, errorMessage?: string) {
    const data: any = { status };
    if (errorMessage !== undefined) data.errorMessage = errorMessage;
    return prisma.execution.update({ where: { id: executionId }, data });
  }

  static async addLog(
    executionId: string,
    log: {
      nodeId?: string;
      nodeTitle?: string;
      actionType?: string;
      status: string;
      message: string;
      inputJson?: unknown;
      outputJson?: unknown;
      durationMs?: number;
    }
  ) {
    return prisma.executionLog.create({
      data: {
        executionId,
        nodeId: log.nodeId ?? null,
        nodeTitle: log.nodeTitle ?? null,
        actionType: log.actionType ?? null,
        status: log.status as ExecutionLogStatus,
        message: log.message,
        inputJson: log.inputJson as any ?? undefined,
        outputJson: log.outputJson as any ?? undefined,
        durationMs: log.durationMs ?? null,
        startedAt: new Date(),
        finishedAt: new Date(),
      },
    });
  }

  static async finishExecution(executionId: string, status: string, errorMessage?: string) {
    const execution = await prisma.execution.findUnique({ where: { id: executionId } });
    if (!execution) throw new Error("Execução não encontrada.");

    const finishedAt = new Date();
    const durationMs = execution.startedAt
      ? finishedAt.getTime() - new Date(execution.startedAt).getTime()
      : 0;

    return prisma.execution.update({
      where: { id: executionId },
      data: {
        status: status as ExecutionStatus,
        finishedAt,
        durationMs,
        errorMessage: errorMessage ?? null,
      },
    });
  }

  static async createQueued(flowId: string) {
    const flow = await prisma.flow.findUnique({
      where: { id: flowId },
    });
    if (!flow) throw new Error("Fluxo não encontrado.");

    const nodes = Array.isArray(flow.nodesJson) ? (flow.nodesJson as any[]) : [];
    if (nodes.length === 0) throw new Error("Não é possível executar um fluxo vazio.");

    return prisma.execution.create({
      data: {
        robotId: flow.robotId,
        flowId: flow.id,
        status: ExecutionStatus.QUEUED,
      },
    });
  }
}
