// Cloudflare Worker: sarkadi-tai-chi — a Tai Chi-jelentkezések fogadója.
// A sarkadi-site szolgáltatáskötésen (TAICHI) át hívja a /tai-chi/api/jelentkezes címről.
// Beállítások (titkok): TAICHI_WEBHOOK_URL, TAICHI_SECRET — a Tai Chi Apps Script-projektből.
import { handleTaiChiRequest } from '../src/taichi-api.js';

export default { fetch: (request, env) => handleTaiChiRequest(request, env) };
