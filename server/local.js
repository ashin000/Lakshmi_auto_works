import { DatabaseSync } from 'node:sqlite';
import { settingsStore } from './store.js';

// Provide the subset of D1's statement interface used by the production store.
export function localStore(file) {
  const db = new DatabaseSync(file);
  return settingsStore({
    prepare(sql) {
      const statement = db.prepare(sql);
      const bound = (...args) => ({
        first: () => statement.get(...args),
        run: () => ({ meta: statement.run(...args) }),
        bind: bound
      });
      return bound();
    }
  });
}
