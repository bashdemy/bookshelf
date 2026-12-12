import { neon } from '@neondatabase/serverless';

let sqlInstance: ReturnType<typeof neon> | null = null;

function getSql() {
  if (!sqlInstance) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    sqlInstance = neon(databaseUrl);
  }
  return sqlInstance;
}

export const sql = new Proxy(() => {}, {
  apply(_target, _thisArg, argumentsList) {
    return (getSql() as unknown as (...args: unknown[]) => unknown)(...argumentsList);
  },
  get(_target, prop) {
    const instance = getSql() as unknown as Record<PropertyKey, unknown>;
    const value = instance[prop];
    return typeof value === 'function' ? value.bind(instance) : value;
  },
}) as unknown as ReturnType<typeof neon>;
