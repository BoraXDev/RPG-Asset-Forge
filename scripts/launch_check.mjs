import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const dist=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
assert.equal(html,dist,'Root index.html must equal the offline build; double-clicking the root must work without loading modules.');
assert.doesNotMatch(html,/<script[^>]*\b(?:type=["']module["']|src=)/i);
assert.doesNotMatch(html,/<link[^>]*rel=["']stylesheet["']/i);
console.log('PASS root HTML is the self-contained offline build');
