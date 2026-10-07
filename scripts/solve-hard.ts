import { createAndVisit } from './solve-common.js';
await createAndVisit('hard', (url) => `<input name="challenge" value="${url}">`);
