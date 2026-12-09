// A single SVG definition drives previews, PNGs and atlases.
export const modifierColors = {fire_mod:'#ff7540',ice_mod:'#65d9ff',void_mod:'#ba7cff'};
export function renderStyle(asset, settings) {
  const mod = modifierColors[asset.mod];
  return {color: mod || settings.primary, stroke: settings.stroke, glow: mod ? Math.max(10,settings.glow) : settings.glow};
}
export function svgFor(asset, settings, size=24) {
  const {color,stroke,glow}=renderStyle(asset,settings);
  // Zero-width strokes are intentionally invisible. Do not substitute a default.
  const defs=glow>0 ? `<defs><filter id="glow" x="-100%" y="-100%" width="300%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${glow/12}" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` : '';
  // A small inset protects wide strokes at the edges; identical framing at every size.
  const paths=asset.layers?asset.layers.map(layer=>{const c=layer.color??color;return `<path d="${layer.p}" fill="${layer.fill?c:'none'}" stroke="${c}" stroke-width="${layer.stroke}" stroke-linecap="round" stroke-linejoin="round"/>`;}).join(''):`<path d="${asset.p}" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 28 28" width="${size}" height="${size}" fill="none">${defs}<g${glow>0?' filter="url(#glow)"':''}>${paths}</g></svg>`;
}
export function previewURL(asset, settings) {return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgFor(asset,settings,96));}
export async function rasterize(asset,settings,size) {
  const url=URL.createObjectURL(new Blob([svgFor(asset,settings,size)],{type:'image/svg+xml'}));
  try {
    const img=new Image();
    await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('SVG decode failed: '+asset.id));img.src=url;});
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d'); if(!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img,0,0,size,size);return canvas;
  } finally { URL.revokeObjectURL(url); }
}
export function pngBlob(canvas) {return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG encoding failed')),'image/png'));}
