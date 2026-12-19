import { defaults, validate } from '../src/settings.js';

const table = 'CREATE TABLE IF NOT EXISTS workshop_settings (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)';
const read = 'SELECT revision, body FROM workshop_settings WHERE id=1';
const first = 'INSERT OR IGNORE INTO workshop_settings (id, revision, body) VALUES (1, 1, ?)';
const update = 'UPDATE workshop_settings SET revision=revision+1, body=? WHERE id=1 AND revision=?';

// D1 and the local preview share the same SQLite queries. A stale save cannot
// silently replace changes from a different device.
export function settingsStore(db) {
  return {
    async get() {
      let row;
      try {
        row = await db.prepare(read).first();
      } catch (error) {
        if (!/no such table: (?:main\.)?workshop_settings/i.test(error.message)) throw error;
      }
      return row ? { revision: row.revision, settings: validate(JSON.parse(row.body)) }
        : { revision: 0, settings: validate(defaults) };
    },
    async put(revision, settings) {
      const body = JSON.stringify(settings);
      if (!revision) await db.prepare(table).run();
      const statement = revision ? db.prepare(update).bind(body, revision) : db.prepare(first).bind(body);
      const result = await statement.run();
      return result.meta.changes === 1;
    }
  };
}
