import { settingsAPI } from './api.js';
import { settingsStore } from './store.js';

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/settings') return env.ASSETS.fetch(request);
    return settingsAPI(request, {
      store: env.WORKSHOP_DB && settingsStore(env.WORKSHOP_DB),
      secret: env.ADMIN_PASSWORD,
      equal: (a, b) => crypto.subtle.timingSafeEqual(a, b)
    });
  }
};
