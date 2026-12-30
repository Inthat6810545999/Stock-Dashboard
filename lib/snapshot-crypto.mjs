import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';

const keyFrom=secret=>createHash('sha256').update(secret).digest();

export function sealSnapshot(value,secret=process.env.SNAPSHOT_KEY){
 if(!secret||value?.sealed===1)return value;
 const iv=randomBytes(12);
 const cipher=createCipheriv('aes-256-gcm',keyFrom(secret),iv);
 const data=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);
 return {sealed:1,iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),data:data.toString('base64')};
}

export function openSnapshot(value,secret=process.env.SNAPSHOT_KEY){
 if(!value||typeof value!=='object'||value.sealed!==1)return value;
 if(!secret)throw Error('SNAPSHOT_KEY is required to read this snapshot.');
 const decipher=createDecipheriv('aes-256-gcm',keyFrom(secret),Buffer.from(value.iv,'base64'));
 decipher.setAuthTag(Buffer.from(value.tag,'base64'));
 return JSON.parse(Buffer.concat([decipher.update(Buffer.from(value.data,'base64')),decipher.final()]).toString('utf8'));
}
