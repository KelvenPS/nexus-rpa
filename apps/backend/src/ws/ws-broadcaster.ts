// Use structural type to avoid @types/ws dependency
type WsSocket = {
  send(data: string): void;
  on(event: string, listener: (...args: any[]) => void): void;
  readyState: number;
};

type WsClient = { ws: WsSocket; executionId: string };

class WsBroadcaster {
  private clients = new Set<WsClient>();

  add(ws: WsSocket, executionId: string): void {
    const client: WsClient = { ws, executionId };
    this.clients.add(client);
    ws.on("close", () => this.clients.delete(client));
  }

  broadcast(executionId: string, event: string, data: unknown): void {
    const payload = JSON.stringify({ event, data, ts: Date.now() });
    for (const client of this.clients) {
      if (client.executionId !== executionId) continue;
      try {
        if (client.ws.readyState === 1 /* OPEN */) {
          client.ws.send(payload);
        }
      } catch {
        this.clients.delete(client);
      }
    }
  }

  clientCount(executionId?: string): number {
    if (!executionId) return this.clients.size;
    let n = 0;
    for (const c of this.clients) if (c.executionId === executionId) n++;
    return n;
  }
}

export const wsBroadcaster = new WsBroadcaster();
