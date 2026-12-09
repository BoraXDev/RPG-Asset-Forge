// ZIP32, stored entries (no compression), UTF-8 filenames, CRC-32.
// All generated data is small; avoid third-party ZIP dependencies.
const encoder = new TextEncoder();
const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);return i>>>0;});
function crc32(bytes){let n=0xffffffff;for(const b of bytes)n=(n>>>8)^table[(n^b)&255];return (n^0xffffffff)>>>0;}
function header(size){const bytes=new Uint8Array(size),view=new DataView(bytes.buffer);return {bytes,u16:(p,v)=>view.setUint16(p,v,true),u32:(p,v)=>view.setUint32(p,v,true)};}
export async function makeZip(entries,{signal}={}){
  const local=[],central=[],seen=new Set(),directories=new Set();
  signal?.throwIfAborted();let offset=0,centralSize=0;
  if(entries.length>65535)throw new Error('Too many ZIP entries');
  for(const [name,value] of entries){
    signal?.throwIfAborted();
    if(!/^[a-zA-Z0-9_./-]+$/.test(name)||name.startsWith('/')||name.split('/').some(part=>!part||part==='.'||part==='..'))throw new Error('Invalid ZIP name: '+name);
    const parts=name.toLowerCase().split('/'),key=parts.join('/');
    if(parts.some(part=>part.endsWith('.')||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))||seen.has(key)||directories.has(key))throw new Error('Invalid or conflicting ZIP name: '+name);
    for(let i=1;i<parts.length;i++){const dir=parts.slice(0,i).join('/');if(seen.has(dir))throw new Error('Conflicting ZIP path: '+name);directories.add(dir);}seen.add(key);
    const filename=encoder.encode(name);if(filename.length>65535)throw new Error('ZIP filename too long');const data=typeof value==='string'?encoder.encode(value):new Uint8Array(await value.arrayBuffer());signal?.throwIfAborted();if(data.length>0xffffffff||offset+30+filename.length+data.length>0xffffffff)throw new Error('ZIP32 size limit');const crc=crc32(data);
    const h=header(30);h.u32(0,0x04034b50);h.u16(4,20);h.u16(6,0x800);h.u16(12,33);h.u32(14,crc);h.u32(18,data.length);h.u32(22,data.length);h.u16(26,filename.length);
    const c=header(46);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u16(14,33);c.u32(16,crc);c.u32(20,data.length);c.u32(24,data.length);c.u16(28,filename.length);c.u32(42,offset);
    local.push(h.bytes,filename,data);central.push(c.bytes,filename);offset+=30+filename.length+data.length;centralSize+=46+filename.length;
    if(local.length%24===0)await new Promise(resolve=>setTimeout(resolve,0));
  }
  signal?.throwIfAborted();
  if(offset+centralSize+22>0xffffffff)throw new Error('ZIP32 size limit');
  const e=header(22);e.u32(0,0x06054b50);e.u16(8,entries.length);e.u16(10,entries.length);e.u32(12,centralSize);e.u32(16,offset);
  return new Blob([...local,...central,e.bytes],{type:'application/zip'});
}
