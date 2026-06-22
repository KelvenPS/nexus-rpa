import { prisma } from "../lib/prisma";
import { validateActionConfig } from "../domain/actions/validators";

export class ActionsService {
  static async listActions() {
    return prisma.actionDefinition.findMany({
      where: { isEnabled: true },
      orderBy: { name: "asc" },
    });
  }

  static async getActionByType(type: string) {
    const action = await prisma.actionDefinition.findUnique({
      where: { type },
    });
    if (!action) throw new Error("Definição de ação não encontrada.");
    return action;
  }

  static validateAction(type: string, config: any) {
    return validateActionConfig(type, config);
  }
}
