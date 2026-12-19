import { settingsAPI } from '../../server/api.js';
import { settingsStore } from '../../server/store.js';

export function onRequest({ request, env }) {
  return settingsAPI(request, {
    store: env.WORKSHOP_DB && settingsStore(env.WORKSHOP_DB),
    secret: env.ADMIN_PASSWORD,
    equal: (a, b) => crypto.subtle.timingSafeEqual(a, b)
  });
}
