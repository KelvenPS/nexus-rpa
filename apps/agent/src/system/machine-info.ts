import os from "node:os";

export interface MachineInfo {
  os: string;
  arch: string;
  cpuUsage: number;
  memoryUsage: number;
  totalMemoryMb: number;
  freeMemoryMb: number;
}

async function sampleCpuUsage(): Promise<number> {
  const cpus1 = os.cpus();
  await new Promise<void>((r) => setTimeout(r, 500));
  const cpus2 = os.cpus();

  const totals = cpus1.map((cpu, i) => {
    const t1 = Object.values(cpu.times).reduce((a, b) => a + b, 0);
    const t2 = Object.values(cpus2[i].times).reduce((a, b) => a + b, 0);
    const idle1 = cpu.times.idle;
    const idle2 = cpus2[i].times.idle;
    const totalDiff = t2 - t1;
    const idleDiff = idle2 - idle1;
    return totalDiff > 0 ? (1 - idleDiff / totalDiff) * 100 : 0;
  });

  return Math.round(totals.reduce((a, b) => a + b, 0) / totals.length);
}

export async function getMachineInfo(): Promise<MachineInfo> {
  const totalMemBytes = os.totalmem();
  const freeMemBytes = os.freemem();
  const totalMemoryMb = Math.round(totalMemBytes / (1024 * 1024));
  const freeMemoryMb = Math.round(freeMemBytes / (1024 * 1024));
  const memoryUsage = Math.round(((totalMemBytes - freeMemBytes) / totalMemBytes) * 100 * 10) / 10;

  const platform = os.platform();
  const osName = platform === "win32" ? "Windows" : platform === "darwin" ? "macOS" : "Linux";
  const arch = os.arch();

  const cpuUsage = await sampleCpuUsage();

  return { os: osName, arch, cpuUsage, memoryUsage, totalMemoryMb, freeMemoryMb };
}
