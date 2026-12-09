import assert from 'node:assert/strict';
import {assets,mods} from '../src/catalog.js';
import {svgFor,renderStyle} from '../src/render.js';
import {makeZip} from '../src/zip.js';
assert.equal(assets.length,120);assert.equal(new Set(assets.map(a=>a.id)).size,120);assert.equal(new Set(assets.map(a=>a.category)).size,13);
for(const asset of assets){assert.match(asset.id,/^[a-zA-Z0-9_-]+$/);assert.ok(asset.p.length);}
for(const pack of Object.values(mods))for(const entry of pack.entries)assert.ok(assets.some(a=>a.id===entry.id));
const settings={primary:'#b8a880',stroke:0,glow:0};assert.match(svgFor(assets[0],settings,32),/stroke-width="0"/);assert.match(svgFor(assets[0],settings,32),/width="32" height="32"/);assert.equal(renderStyle({...assets[0],mod:'fire_mod'},settings).color,'#ff7540');
const zip=new Uint8Array(await (await makeZip([['test.txt','123456789']])).arrayBuffer());const v=new DataView(zip.buffer);assert.equal(v.getUint32(0,true),0x04034b50);assert.equal(v.getUint32(14,true),0xcbf43926);assert.equal(v.getUint32(zip.length-22,true),0x06054b50);await assert.rejects(makeZip([['x','a'],['x','b']]));await assert.rejects(makeZip([['../x','a']]));console.log('PASS catalog, mod references, SVG, ZIP signature, CRC32, duplicate/traversal rejection');

import {planExport,exportSizes} from '../src/export.js';
for(const size of exportSizes)assert.equal(planExport(1,size,true).width,size+4);
assert.deepEqual(planExport(120,32,true),{padding:4,cell:36,cols:11,rows:11,width:396,height:396});
assert.throws(()=>planExport(120,1024));assert.throws(()=>planExport(120,512,true));assert.throws(()=>planExport(0,32));assert.throws(()=>planExport(1,999));
for(const name of ['a/./b','a//b','a/','/a','a/../b','x'.repeat(65536)])await assert.rejects(makeZip([[name,'a']]));
console.log('PASS extended resolutions, memory guards, ZIP path and filename validation');
