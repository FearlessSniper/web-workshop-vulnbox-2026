import { createAndVisit } from './solve-common.js';
await createAndVisit('hard', (url) => `<input id="challenge" name="challenge" value="${url}">`);
