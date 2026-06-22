import { prisma } from "../lib/prisma";

export class SettingsService {
  static async getAll(): Promise<Record<string, any>> {
    const settings = await prisma.setting.findMany();
    const result: Record<string, any> = {};
    for (const s of settings) {
      result[s.key] = s.valueJson;
    }
    return result;
  }

  static async upsertMany(data: Record<string, any>): Promise<Record<string, any>> {
    const ops = Object.entries(data).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { valueJson: value as any },
        create: { key, valueJson: value as any },
      })
    );
    await prisma.$transaction(ops);
    return SettingsService.getAll();
  }
}
