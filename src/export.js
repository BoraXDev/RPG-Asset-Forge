import {svgFor,rasterize,pngBlob,renderStyle} from './render.js';
import {makeZip} from './zip.js';
export const exportSizes = Object.freeze([24,32,48,64,72,96,128,256,512,1024]);
// Conservative decoded-pixel budget, not a guarantee of available browser memory.
export function planExport(count,size,atlas=false){
  if(!Number.isSafeInteger(count)||count<1||count>10000)throw new Error('No matching icons or invalid count.');
  if(!exportSizes.includes(size))throw new Error('Unsupported export resolution.');
  const padding=4,cell=size+padding,cols=Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/cols);
  const width=cols*cell,height=rows*cell;
  if(count*size*size>64_000_000)throw new Error('Batch exceeds pixel budget. Filter the catalog or choose a smaller size.');
  if(atlas&&(width>8192||height>8192||width*height>32_000_000))throw new Error('Atlas too large. Filter the catalog or choose a smaller size.');
  return {padding,cell,cols,rows,width,height};
}
export async function exportAssets(assets,settings,{atlas=false,signal,onProgress=()=>{}}={}) {
  const size=settings.size,{padding,cell,cols,width,height}=planExport(assets.length,size,atlas);
  signal?.throwIfAborted();
  let sheet,ctx;const frames=Object.create(null),entries=[];
  if(atlas){sheet=document.createElement('canvas');sheet.width=width;sheet.height=height;ctx=sheet.getContext('2d');if(!ctx)throw new Error('Atlas canvas unavailable');}
  const folder=[24,48,72,96].includes(size)?`png_${size/24}x`:`png_${size}px`;
  for(const [i,asset] of assets.entries()){
    signal?.throwIfAborted();
    const canvas=await rasterize(asset,settings,size);
    entries.push([`svg/${asset.id}.svg`,svgFor(asset,settings,size)],[`${folder}/${asset.id}.png`,await pngBlob(canvas)]);
    if(atlas){const x=i%cols*cell+padding/2,y=Math.floor(i/cols)*cell+padding/2;ctx.drawImage(canvas,x,y);frames[asset.id]={x,y,width:size,height:size,category:asset.category};}
    onProgress(Math.round((i+1)/assets.length*95));
    if(i%8===0)await new Promise(r=>setTimeout(r,0));
  }
  signal?.throwIfAborted();
  if(atlas){const phaserFrames=Object.fromEntries(Object.entries(frames).map(([id,f])=>[id,{frame:{x:f.x,y:f.y,w:f.width,h:f.height},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:f.width,h:f.height},sourceSize:{w:f.width,h:f.height}}]));entries.push(['atlas/spritesheet.png',await pngBlob(sheet)],['atlas/metadata.json',JSON.stringify(frames,null,2)],['atlas/phaser.json',JSON.stringify({frames:phaserFrames,meta:{app:'RPG Asset Forge',image:'spritesheet.png',format:'RGBA8888',size:{w:width,h:height},scale:'1'}},null,2)]);}
  entries.push(['manifest.json',JSON.stringify({version:'2.1.0-rc.4',count:assets.length,size,theme:settings.theme,settings:{primary:settings.primary,stroke:settings.stroke,glow:settings.glow},assets:assets.map(a=>({id:a.id,name:a.name,category:a.category,tags:a.tags,modifier:a.mod||null,...renderStyle(a,settings),...(a.layers?{layers:a.layers}:{})}))},null,2)]);
  const blob=await makeZip(entries,{signal});signal?.throwIfAborted();onProgress(100);return blob;
}
