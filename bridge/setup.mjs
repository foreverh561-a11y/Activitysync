import {randomBytes} from 'node:crypto';
import {writeFileSync} from 'node:fs';
const clientId=process.argv[2] || '1579798945075302505';
if(!/^\d{16,22}$/.test(clientId||'')){console.error('Pass your Discord Application ID');process.exit(1);}
const token=randomBytes(32).toString('hex');
try{writeFileSync(new URL('./config.json',import.meta.url),JSON.stringify({clientId,token}),{flag:'wx',mode:0o600});}
catch(e){console.error('Config already exists or cannot be written:',e.code);process.exit(1);}
console.log('Private pairing token:',token);
