import {validatePreset,makePreset} from './presets.js';
export const workspaceLimit=512*1024;
const pathArity={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};
// Accept a deliberately small path grammar, not XML, CSS, arbitrary SVG or URL references.
function canonicalCoordinate(value){
  // Avoid scientific notation, which is outside the supported grammar.
  const [whole,fraction='']=value.replace(/^[+-]/,'').split('.');
  const digits=(whole.replace(/^0+/,'')||'0')+(fraction.replace(/0+$/,'')?'.'+fraction.replace(/0+$/,''):'');
  return digits==='0'?'0':(value.startsWith('-')?'-':'')+digits;
}
export function validatePath(value){
  if(typeof value!=='string'||value.length>2048||!/^[MLHVCSQTAZ0-9+.,\s-]+$/.test(value))throw new Error('Use absolute M/L/H/V/C/S/Q/T/A/Z path commands only.');
  const tokens=value.match(/[MLHVCSQTAZ]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)/g)||[];
  if(tokens.join('')!==value.replace(/[\s,]/g,'')||tokens[0]!=='M'||tokens.length>512)throw new Error('Path must begin with M and contain valid coordinates.');
  let i=0,draw=false;const canonical=[];while(i<tokens.length){const command=tokens[i++];if(!Object.hasOwn(pathArity,command))throw new Error('Write each path command explicitly.');const n=pathArity[command],args=tokens.slice(i,i+n);if(args.length!==n||args.some(x=>!/^[-+]?\d*\.?\d+$|^[-+]?\d+\.$/.test(x)||Math.abs(Number(x))>128))throw new Error('Invalid path coordinate or arity.');if(command==='A'&&(Number(args[0])<0||Number(args[1])<0||!["0","1"].includes(canonicalCoordinate(args[3]))||!["0","1"].includes(canonicalCoordinate(args[4]))))throw new Error('Invalid arc radius or flag.');if(!['M','Z'].includes(command))draw=true;canonical.push(command,...args.map(x=>canonicalCoordinate(x)));i+=n;}
  if(!draw)throw new Error('Path requires at least one drawing command.');const result=canonical.join(' ');if(result.length>2048)throw new Error('Path exceeds canonical 2048 character limit.');return result;
}
export function pathCoordinates(path){
  const t=validatePath(path).split(' '),result=[];
  for(let i=0;i<t.length;){const command=t[i++];for(let j=0;j<pathArity[command];j++,i++)result.push({token:i,command,axis:command==='A'?['rx','ry','rotation','large-arc','sweep','x','y'][j]:(command==='V'||(command!=='H'&&j%2))?'y':'x',value:Number(t[i])});}return result;
}
export function editCoordinate(path,index,value){
  const t=validatePath(path).split(' '),point=pathCoordinates(path)[index];
  if(!Number.isInteger(index)||!point||!Number.isFinite(value)||Math.abs(value)>128)throw new Error('Invalid coordinate.');
  t[point.token]=value.toFixed(6);return validatePath(t.join(' '));
}
export function transformPath(path,{dx=0,dy=0,scale=1}={}){
  if(![dx,dy,scale].every(Number.isFinite)||scale<=0||scale>8)throw new Error('Invalid transform. Scale must be greater than 0 and at most 8.');
  const t=validatePath(path).split(' '),out=[];
  for(let i=0;i<t.length;){const cmd=t[i++];out.push(cmd);for(let j=0;j<pathArity[cmd];j++){const value=Number(t[i++]);if(cmd==='A'&&j<5){out.push((j<2?value*scale:value).toFixed(6));continue;}const axis=cmd==='A'?j-5:cmd==='V'?1:cmd==='H'?0:j%2;const x=12+(value-12)*scale+(axis?dy:dx);out.push(x.toFixed(6));}}
  return validatePath(out.join(' '));
}
// Parse a small SVG subset; never attach source markup to the document.
export function importSvgLayers(text){
  if(typeof text!=='string'||text.length>65536||/<!|<\?/i.test(text))throw new Error('Use a plain SVG without declarations or entities (64 KiB maximum).');
  const doc=new DOMParser().parseFromString(text,'image/svg+xml'),root=doc.documentElement;
  if(root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg'||doc.getElementsByTagName('parsererror').length)throw new Error('Invalid SVG document.');
  const attrs=(el,allowed)=>{for(const a of el.attributes)if(!allowed.includes(a.name))throw new Error('Unsupported SVG attribute: '+a.name);};
  attrs(root,['xmlns','viewBox','width','height','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin']);
  if(!['0 0 24 24','-2 -2 28 28'].includes((root.getAttribute('viewBox')||'').trim().replace(/[,\s]+/g,' ')))throw new Error('SVG must use viewBox 0 0 24 24 or -2 -2 28 28.');
  const value=(el,k,fallback)=>el.getAttribute(k)??root.getAttribute(k)??fallback;
  // The Forge exporter wraps unfiltered paths in an attribute-free group.
  // Accept that exact shape; groups with transforms, styles or nested content remain rejected.
  let children=[...root.children];
  if(children.length===1&&children[0].localName==='g'&&children[0].namespaceURI===root.namespaceURI){
    attrs(children[0],[]);children=[...children[0].children];
  }
  if(children.length<1||children.length>12)throw new Error('Use 1–12 direct paths.');
  const layers=children.map(el=>{
    if(el.localName!=='path'||el.namespaceURI!==root.namespaceURI||el.children.length)throw new Error('Only direct path elements are supported.');
    attrs(el,['d','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin']);
    for(const k of ['stroke-linecap','stroke-linejoin'])if(value(el,k,'round')!=='round')throw new Error('Only round stroke caps and joins are supported.');
    const fill=value(el,'fill','#000000'),stroke=value(el,'stroke','none');
    if(![fill,stroke].every(c=>c==='none'||/^#[0-9a-f]{6}$/i.test(c))||(fill==='none'&&stroke==='none')||(fill!=='none'&&stroke!=='none'&&fill.toLowerCase()!==stroke.toLowerCase()))throw new Error('Use a single hex color per path, or none for fill/stroke.');
    return {p:el.getAttribute('d'),color:fill==='none'?stroke:fill,fill:fill!=='none',stroke:stroke==='none'?0:Number(value(el,'stroke-width','1'))};
  });return validateLayers(layers);
}
export function validateLayers(layers){
  if(!Array.isArray(layers)||layers.length<1||layers.length>12)throw new Error('Use 1–12 layers.');
  return layers.map(layer=>{
    if(!layer||typeof layer!=='object'||(layer.color!==null&&(typeof layer.color!=='string'||!/^#[0-9a-f]{6}$/i.test(layer.color)))||typeof layer.fill!=='boolean'||!Number.isFinite(layer.stroke)||layer.stroke<0||layer.stroke>5||!Number.isInteger(layer.stroke*2))throw new Error('Invalid layer style.');
    return {p:validatePath(layer.p),color:layer.color===null?null:layer.color.toLowerCase(),fill:layer.fill,stroke:layer.stroke};
  });
}
export function validateCustomIcon(raw,used){
  if(!raw||typeof raw!=='object'||typeof raw.id!=='string'||!/^custom_[a-z0-9][a-z0-9_-]{0,47}$/.test(raw.id)||used.has(raw.id))throw new Error('Use a unique ID starting with custom_.');
  if(typeof raw.name!=='string'||!raw.name.trim()||raw.name.length>64||/[\u0000-\u001f\u007f]/.test(raw.name))throw new Error('Enter a name of 1–64 characters.');
  const tags=raw.tags??[];if(!Array.isArray(tags)||tags.length>12||tags.some(t=>typeof t!=='string'||!t.trim()||t.length>32||/[\u0000-\u001f\u007f]/.test(t)))throw new Error('Invalid tags.');
  const layers=Object.hasOwn(raw,'layers')?validateLayers(raw.layers):null;
  return {id:raw.id,n:raw.id,name:raw.name.trim(),category:'Custom',tags:tags.map(t=>t.trim()),pack:'User Workshop',style:layers?'Layered':'Outline',p:layers?layers[0].p:validatePath(raw.p),...(layers?{layers}:{})};
}
export function validateWorkspace(raw,builtins){
  if(!raw||![1,2].includes(raw.version)||!Array.isArray(raw.custom)||raw.custom.length>100||!Array.isArray(raw.collection)||raw.collection.length>builtins.length+100)throw new Error('Invalid workspace schema.');
  const preset=validatePreset(raw.preset),used=new Set(builtins.map(a=>a.id)),custom=[];
  for(const icon of raw.custom){if(raw.version===1&&Object.hasOwn(icon??{},'layers'))throw new Error('Layered icons require workspace v2.');const a=validateCustomIcon(icon,used);used.add(a.id);custom.push(a);}
  if(new Set(raw.collection).size!==raw.collection.length||raw.collection.some(id=>typeof id!=='string'||!used.has(id)))throw new Error('Invalid collection IDs.');
  const result={version:2,preset,custom,collection:[...raw.collection]};
  if(new TextEncoder().encode(JSON.stringify(result,null,2)).length>workspaceLimit)throw new Error('Workspace exceeds 512 KiB.');
  return result;
}
export function makeWorkspace(settings,custom,collection,builtins){return validateWorkspace({version:2,preset:makePreset(settings),custom,collection:[...collection]},builtins);}
