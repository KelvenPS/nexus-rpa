import { prisma } from "../lib/prisma";

export class CredentialsService {
  static async list() {
    const credentials = await prisma.credential.findMany({
      orderBy: { createdAt: "desc" },
    });
    // nunca retornar o valor encriptado na listagem
    return credentials.map(({ encryptedValue: _, ...c }) => ({
      ...c,
      hasValue: true,
    }));
  }

  static async create(data: {
    name: string;
    type: string;
    environment: string;
    identifier?: string;
    encryptedValue: string;
  }) {
    const credential = await prisma.credential.create({ data });
    const { encryptedValue: _, ...safe } = credential;
    return { ...safe, hasValue: true };
  }

  static async update(
    id: string,
    data: {
      name?: string;
      type?: string;
      environment?: string;
      identifier?: string;
      encryptedValue?: string;
    }
  ) {
    const credential = await prisma.credential.update({ where: { id }, data });
    const { encryptedValue: _, ...safe } = credential;
    return { ...safe, hasValue: true };
  }

  static async delete(id: string) {
    await prisma.credential.delete({ where: { id } });
    return { success: true };
  }
}
