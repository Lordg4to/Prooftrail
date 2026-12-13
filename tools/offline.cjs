/* Pack a portable, single-file offline edition with a hash for each inline script. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(path.join(__dirname,'../web',f));
const uri=f=>'data:'+({'ttf':'font/ttf','png':'image/png','svg':'image/svg+xml'}[f.split('.').pop()])+';base64,'+read(f).toString('base64');
const hashes=[];
let html=read('index.html').toString();
html=html.replace(/<link rel="stylesheet" href="([a-z-]+\.css)">/g,(_,sheet)=>{
  const css=read(sheet).toString().replace(/url\((assets\/[^)]+)\)/g,(_,f)=>'url('+uri(f)+')');
  return '<style>'+css+'</style>';
}).replaceAll('assets/mark.svg',uri('assets/mark.svg'))
 .replace(/<script defer src="(.*?)"><\/script>/g,(_,f)=>{
  const source='document.addEventListener("DOMContentLoaded",()=>{\n'+read(f).toString().replace(/\r\n?/g,'\n').replaceAll('assets/mark.svg',uri('assets/mark.svg'))+'\n});';
  hashes.push("'sha256-"+crypto.createHash('sha256').update(source).digest('base64')+"'");
  return '<script>'+source+'</script>';
 });
html=html.replace("connect-src 'none'","script-src "+hashes.join(' ')+"; connect-src 'none'");
fs.writeFileSync(process.argv[2]||'Prooftrail_App.html',html);
