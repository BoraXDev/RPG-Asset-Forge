import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeZip} from '../src/zip.js';
test('ZIP rejects case-insensitive collisions',async()=>{await assert.rejects(makeZip([['svg/A.svg','a'],['svg/a.svg','b']]));});
test('ZIP rejects Windows device names and trailing dots',async()=>{for(const name of ['CON.svg','png/AUX.png','COM1.txt','folder./x.svg'])await assert.rejects(makeZip([[name,'a']]));});
test('ZIP rejects file/directory conflicts',async()=>{for(const entries of [[['svg','a'],['svg/x.svg','b']],[['svg/x.svg','b'],['SVG','a']]])await assert.rejects(makeZip(entries));});
test('aborted ZIP never reads entry data',async()=>{const c=new AbortController();c.abort();let reads=0;await assert.rejects(makeZip([['a.png',{arrayBuffer:async()=>{reads++;return new ArrayBuffer(0);}}]],{signal:c.signal}),{name:'AbortError'});assert.equal(reads,0);});
test('ZIP stops after an abort during blob read',async()=>{const c=new AbortController();let reads=0;await assert.rejects(makeZip([['a.png',{arrayBuffer:async()=>{c.abort();return new ArrayBuffer(0);}}],['b.png',{arrayBuffer:async()=>{reads++;return new ArrayBuffer(0);}}]],{signal:c.signal}),{name:'AbortError'});assert.equal(reads,0);});
