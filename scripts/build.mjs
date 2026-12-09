import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const files=['catalog','render','zip','export','presets','expansion','workshop','studio','main'];
const code=files.map(name=>read(`src/${name}.js`).replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')).join('\n');
let html=read('src/app.template.html').replace('  <script type="module" src="./src/main.js"></script>','').replace('<link rel="stylesheet" href="./src/style.css">',()=>`<style>${read('src/style.css')}</style>`).replace('</body>',()=>`<script>\n${code.replace(/<\/script/gi,'<\\/script')}\n</script>\n</body>`);
const dist=path.join(root,'dist');fs.mkdirSync(dist,{recursive:true});fs.writeFileSync(path.join(dist,'index.html'),html);fs.writeFileSync(path.join(root,'index.html'),html);for(const file of ['README.md','LICENSE.txt','CHANGELOG.md'])fs.copyFileSync(path.join(root,file),path.join(dist,file));console.log('Built standalone dist/index.html');

for(const file of ['examples/starter-workspace.json','docs/ENGINE_IMPORT.md','docs/RELEASE_GATE.md','CONTRIBUTING.md','TEST_REPORT.md']){const dest=path.join(dist,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest);}
