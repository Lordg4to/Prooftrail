const fs = require('node:fs'), path = require('node:path');
const root=path.join(__dirname,'web');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.ttf':'font/ttf','.svg':'image/svg+xml'};
require('node:http').createServer((req,res)=>{
 const file=path.resolve(root,'.'+(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(file)]||'text/plain'});res.end(e?'Not found':b);});
}).listen(8080,'127.0.0.1',()=>console.log('http://127.0.0.1:8080'));
