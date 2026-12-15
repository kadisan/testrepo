// Cloudflare Worker: sarkadi-tai-chi — a Tai Chi-jelentkezések és a Tai Chi-írások fogadója.
// A sarkadi-site szolgáltatáskötésen (TAICHI) át hívja a /tai-chi/api/... címekről.
// Beállítások (titkok): TAICHI_WEBHOOK_URL, TAICHI_SECRET — a Tai Chi Apps Script-projektből.
import { handleTaiChiRequest } from '../src/taichi-api.js';
import { handleIrasokRequest, IRASOK_API } from '../src/taichi-irasok-api.js';

const irasok = new Set(Object.values(IRASOK_API));

export default {
  fetch: (request, env) => irasok.has(new URL(request.url).pathname)
    ? handleIrasokRequest(request, env) : handleTaiChiRequest(request, env),
};
