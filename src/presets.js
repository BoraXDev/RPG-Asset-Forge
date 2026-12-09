import {exportSizes} from './export.js';
import {mods} from './catalog.js';
export function validatePreset(value){
  const fail=()=>{throw new Error('Invalid preset: expected a version 1 Forge profile with valid settings.');};
  if(!value||typeof value!=='object'||Array.isArray(value)||value.version!==1||!['dark-fantasy','sci-fi'].includes(value.theme)||!exportSizes.includes(value.size)||typeof value.primary!=='string'||!/^#[0-9a-f]{6}$/i.test(value.primary)||!Number.isFinite(value.stroke)||value.stroke<0||value.stroke>5||!Number.isInteger(value.stroke*2)||!Number.isInteger(value.glow)||value.glow<0||value.glow>50||!Array.isArray(value.mods)||value.mods.length>Object.keys(mods).length||new Set(value.mods).size!==value.mods.length||!value.mods.every(id=>typeof id==='string'&&Object.hasOwn(mods,id)))fail();
  return {version:1,theme:value.theme,size:value.size,primary:value.primary.toLowerCase(),stroke:value.stroke,glow:value.glow,mods:[...value.mods]};
}
export function makePreset(settings){return validatePreset({version:1,theme:settings.theme,size:settings.size,primary:settings.primary,stroke:settings.stroke,glow:settings.glow,mods:[...settings.mods]});}
