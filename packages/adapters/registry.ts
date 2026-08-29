import { DataSourceAdapter, Offer } from '@deal-sniper/types';

export class AdapterRegistry {
  private adapters: Map<string, DataSourceAdapter> = new Map();

  register(adapter: DataSourceAdapter): void {
    if (this.adapters.has(adapter.providerId)) {
      throw new Error(`Adapter ${adapter.providerId} is already registered.`);
    }
    this.adapters.set(adapter.providerId, adapter);
  }

  get(providerId: string): DataSourceAdapter {
    const adapter = this.adapters.get(providerId);
    if (!adapter) throw new Error(`Provider ${providerId} not found.`);
    return adapter;
  }

  getAll(): DataSourceAdapter[] {
    return Array.from(this.adapters.values());
  }

  async healthcheckAll(): Promise<Record<string, { ok: boolean; latencyMs: number; lastError?: string }>> {
    const results: Record<string, { ok: boolean; latencyMs: number; lastError?: string }> = {};
    for (const [id, adapter] of this.adapters.entries()) {
      results[id] = await adapter.healthcheck();
    }
    return results;
  }
}

export const registry = new AdapterRegistry();
