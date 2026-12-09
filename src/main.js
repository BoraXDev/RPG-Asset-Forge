import {initStudio} from './studio.js';
import {assets,mods} from './catalog.js';
import {previewURL,modifierColors} from './render.js';
import {exportAssets,planExport} from './export.js';
import {makePreset,validatePreset} from './presets.js';
import {expansionAssets} from './expansion.js';
import {workspaceLimit,validateCustomIcon,validateWorkspace,makeWorkspace} from './workshop.js';
const builtins=[...assets,...expansionAssets];
let custom=[],collection=new Set();
const $=id=>document.getElementById(id);
const state={theme:'dark-fantasy',primary:'#b8a880',glow:0,stroke:2,size:72,category:'all',search:'',selected:null,mods:new Set()};
let controller=null, styleTimer=null;
const recoveryKey='rpg-forge-recovery-v2';let recoveryReady=false,lastRecovery=null;
function persistRecovery(){
 if(!recoveryReady||!$('autoSave').checked)return;
 try{const text=JSON.stringify(makeWorkspace(state,custom,collection,builtins));if(text!==lastRecovery){localStorage.setItem(recoveryKey,text);lastRecovery=text;}$('recoveryStatus').textContent='Local recovery saved. Keep a JSON backup too.';}
 catch(e){$('recoveryStatus').textContent='Local recovery failed. Save a JSON backup now.';}
}
function restoreRecovery(){
 try{const text=localStorage.getItem(recoveryKey);if(text!==null){$('autoSave').checked=true;const w=validateWorkspace(JSON.parse(text),builtins);custom=w.custom;collection=new Set(w.collection);applyPreset(w.preset);$('recoveryStatus').textContent='Recovered local workspace.';}}
 catch(e){$('recoveryStatus').textContent='Local recovery unavailable or invalid. Stored data was not replaced.';$('autoSave').checked=false;}
 recoveryReady=true;
 $('autoSave').onchange=()=>{if($('autoSave').checked)persistRecovery();else{try{localStorage.removeItem(recoveryKey);lastRecovery=null;$('recoveryStatus').textContent='Local recovery off; stored copy removed.';}catch(e){$('recoveryStatus').textContent='Could not remove stored copy.';}}};
}
const modLabels={fire_mod:'Ember Covenant · Fire',ice_mod:'Glacial Dominion · Ice',void_mod:'Void Convergence · Void'};
const sizes={scale1x:24,scale2x:48,scale3x:72,scale4x:96,preset32:32,preset64:64};
function catalog(){return [...builtins,...custom].map(base=>{
  const a={...base,tags:[...base.tags],mod:null};
  // Fixed precedence: fire < ice < void; last matching active pack wins the color/name.
  for(const [id,pack] of Object.entries(mods))if(state.mods.has(id)){
    const entry=pack.entries.find(e=>e.id===a.id);if(!entry)continue;a.mod=id;
    for(const rule of entry.rules){if(rule.type==='REPLACE')a[rule.field]=rule.value;else if(rule.type==='EXTEND'&&rule.field==='tags')a.tags=[...new Set([...a.tags,...rule.value])];}
  }return a;
});}
function filtered(all=catalog()){const q=state.search.trim().toLowerCase();return all.filter(a=>(!$('collectionOnly').checked||collection.has(a.id))&&(state.category==='all'||a.category===state.category)&&(!q||[a.name,a.id,a.category,...a.tags].some(x=>x.toLowerCase().includes(q))));}
function pressed(el,yes){el.classList.toggle('active',yes);el.setAttribute('aria-pressed',String(yes));}
function selection(){const a=catalog().find(x=>x.id===state.selected);const preview=$('selectedPreview');preview.hidden=!a;$('clearSelection').hidden=!a;if(a){preview.src=previewURL(a,state);$('selectedMetadata').textContent=`ID: ${a.id} · Tags: ${a.tags.join(', ')}`;}else{preview.removeAttribute('src');$('selectedMetadata').textContent='';}$('selectionInfo').textContent=a?`${a.name} · ${a.category}${a.mod?' · '+modLabels[a.mod]:''}`:'Select an icon to inspect it.';if(a&&!filtered().some(x=>x.id===a.id))$('selectionInfo').textContent+=' · Outside current filter';$('toggleCollection').hidden=!a;$('toggleCollection').textContent=a&&collection.has(a.id)?'Remove from collection':'Add to collection';$('removeCustom').hidden=!a||!custom.some(x=>x.id===a.id);$('editCustom').hidden=$('removeCustom').hidden;$('collectionCount').textContent=collection.size;$('exportScope').querySelector('[value=all]').textContent=`All ${builtins.length+custom.length} icons`;$('exportScope').querySelector('[value=selected]').disabled=!a;if(!a&&$('exportScope').value==='selected')$('exportScope').value='filtered';estimate();}
function render(){const list=filtered(),grid=$('assetGrid');grid.replaceChildren();$('infIcons').textContent=list.length;
  for(const a of list){const card=document.createElement('button');card.type='button';card.className='asset-item';card.dataset.assetId=a.id;card.setAttribute('aria-label',a.name);card.setAttribute('aria-pressed',String(state.selected===a.id));card.classList.toggle('selected',state.selected===a.id);card.classList.toggle('in-collection',collection.has(a.id));
    const plate=document.createElement('span');plate.className='icon-plate';const img=document.createElement('img');img.loading='lazy';img.decoding='async';img.src=previewURL(a,state);img.alt='';img.width=42;img.height=42;plate.append(img);const label=document.createElement('span');label.className='item-label';label.textContent=a.name;card.append(plate,label);
    if(a.mod){const badge=document.createElement('span');badge.className='mod-badge';badge.style.backgroundColor=modifierColors[a.mod];badge.title=modLabels[a.mod];card.append(badge);}
    card.onclick=()=>{state.selected=a.id;for(const el of grid.children){const yes=el===card;el.classList.toggle('selected',yes);el.setAttribute('aria-pressed',String(yes));}selection();};grid.append(card);
  }if(!list.length){const msg=document.createElement('p');msg.className='empty-state';msg.textContent='No matching icons. Try another search or category.';grid.append(msg);}selection();persistRecovery();}
function setTheme(theme){state.theme=theme;document.body.dataset.theme=theme;pressed($('themeDark'),theme==='dark-fantasy');pressed($('themeSciFi'),theme==='sci-fi');persistRecovery();}
function setSize(size){state.size=size;for(const [id,v] of Object.entries(sizes))pressed($(id),size===v);$('largeSize').value=Object.values(sizes).includes(size)?'':String(size);$('infSize').textContent=size+'px';estimate();persistRecovery();}
function refreshStylePreviews(){
  if(styleTimer!==null){clearTimeout(styleTimer);styleTimer=null;}
  const byId=new Map(filtered().map(a=>[a.id,a]));
  for(const card of $('assetGrid').querySelectorAll('.asset-item')){const a=byId.get(card.dataset.assetId);if(!a)continue;const img=card.querySelector('img'),src=previewURL(a,state);if(img.getAttribute('src')!==src)img.src=src;}
  selection();persistRecovery();
}
function updateStyle(defer=false){state.primary=$('custPrimary').value;state.stroke=Number($('custStroke').value);state.glow=Number($('custGlow').value);$('custStrokeVal').textContent=state.stroke+'px';$('custGlowVal').textContent=state.glow;const colors={forest:'#73d6a0',ember:'#ff915d',arcane:'#b69aff',frost:'#80d9ff',gold:'#e8bd73',mono:'#ffffff'};$('palette').value=Object.keys(colors).find(k=>colors[k]===state.primary)??'';if(defer===true){if(styleTimer!==null)clearTimeout(styleTimer);styleTimer=setTimeout(refreshStylePreviews,120);}else refreshStylePreviews();}
function scopedAssets(){const all=catalog(),scope=$('exportScope').value;return scope==='all'?all:scope==='selected'?all.filter(a=>a.id===state.selected):scope==='collection'?all.filter(a=>collection.has(a.id)):filtered(all);}
function estimate(){const list=scopedAssets();let message=`${list.length} icons · ${state.size} × ${state.size} px`;try{planExport(list.length,state.size);try{planExport(list.length,state.size,true);}catch(e){message+=' · Atlas: '+e.message;}}catch(e){message+=' · '+e.message;}$('exportEstimate').textContent=message;}
function status(text,progress){$('statLabel').textContent=text;if(progress!==undefined){$('pCont').style.display='block';$('pBar').style.width=progress+'%';$('statProg').textContent=progress+'%';$('pCont').setAttribute('aria-valuenow',String(progress));}}
async function runExport(atlas){if(controller)return;const list=scopedAssets();if(!list.length){status('No matching icons to export.',0);return;}const settings={...state};controller=new AbortController();$('btnZip').disabled=$('btnAtlas').disabled=true;$('cancelExport').hidden=false;status('Forging '+list.length+' icons…',0);
  try{const blob=await exportAssets(list,settings,{atlas,signal:controller.signal,onProgress:p=>status('Forging '+list.length+' icons…',p)});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`rpg_forge_${atlas?'atlas':'assets'}_${settings.size}px.zip`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status('Export ready ✓',100);}catch(e){status(e.name==='AbortError'?'Export cancelled.':'Export failed: '+e.message,0);if(e.name!=='AbortError')console.error(e);}finally{controller=null;$('btnZip').disabled=$('btnAtlas').disabled=false;$('cancelExport').hidden=true;}}
function savePreset(){
  const blob=new Blob([JSON.stringify(makePreset(state),null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='forge-preset.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);$('presetStatus').textContent='Preset saved.';
}
async function loadPreset(){
  const input=$('loadPreset'),file=input.files[0];if(!file)return;input.disabled=true;$('presetStatus').textContent='Reading preset…';
  try{if(file.size>16384)throw new Error('Preset exceeds 16 KiB.');const p=validatePreset(JSON.parse(await file.text()));
    applyPreset(p);$('presetStatus').textContent='Loaded preset.';
  }catch(e){$('presetStatus').textContent='Invalid preset. Settings unchanged.';}finally{input.value='';input.disabled=false;}
}
function applyPreset(p){const wasReady=recoveryReady;recoveryReady=false;setTheme(p.theme);setSize(p.size);$('custPrimary').value=p.primary;$('custStroke').value=p.stroke;$('custGlow').value=p.glow;state.mods=new Set(p.mods);for(const box of $('modPanelContainer').querySelectorAll('input[data-id]'))box.checked=state.mods.has(box.dataset.id);updateStyle();render();recoveryReady=wasReady;persistRecovery();}
function downloadJSON(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
let editingId=null;
function openCustom(icon=null){editingId=icon?.id??null;$('customId').value=icon?.id??'custom_';$('customId').readOnly=!!icon;$('customName').value=icon?.name??'';$('customPath').value=icon?.p??'M 4 4 L 20 4 L 20 20 L 4 20 Z';$('customTags').value=icon?.tags.join(', ')??'';$('customError').textContent='';$('customDialog').showModal();}
function resetCatalogFilter(){state.category='all';state.search='';$('catalogSearch').value='';$('collectionOnly').checked=false;for(const b of $('categoryFilters').children)pressed(b,b.dataset.category==='all');}
function commitCustom(raw,id){if(!id&&custom.length>=100)throw new Error('Maximum 100 custom icons.');const used=new Set([...builtins,...custom.filter(x=>x.id!==id)].map(a=>a.id));const a=validateCustomIcon(raw,used);const next=id?custom.map(x=>x.id===id?a:x):[...custom,a];makeWorkspace(state,next,collection,builtins);custom=next;state.selected=a.id;resetCatalogFilter();render();$('workspaceStatus').textContent='Custom icon saved. Save workspace to keep changes.';}
function wireWorkshop(){
  const openStudio=initStudio({getSettings:()=>state,commit:commitCustom});$('studioOpen').onclick=()=>openStudio();
  $('collectionOnly').onchange=render;
  $('toggleCollection').onclick=()=>{if(!state.selected)return;if(collection.has(state.selected))collection.delete(state.selected);else collection.add(state.selected);render();if(!$('toggleCollection').hidden)$('toggleCollection').focus();};
  $('addFiltered').onclick=()=>{for(const a of filtered())collection.add(a.id);render();};
  $('clearCollection').onclick=()=>{collection.clear();render();};
  $('customOpen').onclick=()=>openCustom();$('editCustom').onclick=()=>{const a=custom.find(x=>x.id===state.selected);if(a){if(a.layers)openStudio(a);else openCustom(a);}};
  $('customCancel').onclick=()=>$('customDialog').close();
  $('customForm').onsubmit=e=>{e.preventDefault();try{commitCustom({id:$('customId').value,name:$('customName').value,p:$('customPath').value,tags:$('customTags').value.split(',').map(t=>t.trim()).filter(Boolean)},editingId);$('customDialog').close();}catch(err){$('customError').textContent=err.message;}};
  $('removeCustom').onclick=()=>{const id=state.selected;if(!custom.some(a=>a.id===id))return;custom=custom.filter(a=>a.id!==id);collection.delete(id);state.selected=null;render();$('workspaceStatus').textContent='Custom icon removed.';$('catalogSearch').focus();};
  $('saveWorkspace').onclick=()=>{try{downloadJSON('forge-workspace.json',makeWorkspace(state,custom,collection,builtins));$('workspaceStatus').textContent='Workspace saved.';}catch(e){$('workspaceStatus').textContent='Cannot save: '+e.message;}};
  $('loadWorkspace').onchange=async()=>{const input=$('loadWorkspace'),file=input.files[0];if(!file)return;input.disabled=true;try{if(file.size>workspaceLimit)throw new Error('Workspace exceeds 512 KiB.');const w=validateWorkspace(JSON.parse(await file.text()),builtins);custom=w.custom;collection=new Set(w.collection);state.selected=null;resetCatalogFilter();applyPreset(w.preset);$('workspaceStatus').textContent='Loaded workspace.';}catch(e){$('workspaceStatus').textContent='Invalid workspace. Previous workspace unchanged.';}finally{input.value='';input.disabled=false;}};
}
function init(){
  const filters=$('categoryFilters');for(const category of ['all',...new Set(builtins.map(a=>a.category)),'Custom']){const b=document.createElement('button');b.type='button';b.className='filter-btn';b.dataset.category=category;b.textContent=category==='all'?'All':category;pressed(b,category==='all');b.onclick=()=>{state.category=category;for(const el of filters.children)pressed(el,el===b);render();};filters.append(b);}
  const panel=$('modPanelContainer'),heading=document.createElement('h2');heading.className='mod-title';heading.textContent='Reality Modifiers';panel.append(heading);for(const [id,label] of Object.entries(modLabels)){const el=document.createElement('label');el.className='mod-option';const box=document.createElement('input');box.type='checkbox';box.dataset.id=id;box.onchange=()=>{if(box.checked)state.mods.add(id);else state.mods.delete(id);render();};const dot=document.createElement('span');dot.className='mod-dot';dot.style.backgroundColor=modifierColors[id];el.append(box,dot,document.createTextNode(label));panel.append(el);}
  $('themeDark').onclick=()=>setTheme('dark-fantasy');$('themeSciFi').onclick=()=>setTheme('sci-fi');for(const [id,size] of Object.entries(sizes))$(id).onclick=()=>setSize(size);
  $('largeSize').onchange=e=>{if(e.target.value)setSize(Number(e.target.value));else setSize(72);};$('clearSelection').onclick=()=>{const id=state.selected;state.selected=null;render();(Array.from($('assetGrid').querySelectorAll('.asset-item')).find(el=>el.dataset.assetId===id)||$('catalogSearch')).focus();};$('exportScope').onchange=estimate;
  for(const id of ['custPrimary','custStroke','custGlow']){$(id).oninput=()=>updateStyle(true);$(id).onchange=()=>updateStyle(true);}
  $('palette').onchange=()=>{const color={forest:'#73d6a0',ember:'#ff915d',arcane:'#b69aff',frost:'#80d9ff',gold:'#e8bd73',mono:'#ffffff'}[$('palette').value];if(color){$('custPrimary').value=color;updateStyle();}};
  $('resetStyle').onclick=()=>{$('custPrimary').value='#b8a880';$('custStroke').value=2;$('custGlow').value=0;updateStyle();};
  wireWorkshop();$('savePreset').onclick=savePreset;$('loadPreset').onchange=loadPreset;
  $('catalogSearch').oninput=e=>{state.search=e.target.value;render();};$('btnZip').onclick=()=>runExport(false);$('btnAtlas').onclick=()=>runExport(true);$('cancelExport').onclick=()=>controller?.abort();setTheme(state.theme);setSize(state.size);updateStyle();render();restoreRecovery();status(`Ready · ${builtins.length} icons loaded`,0);
}
init();
