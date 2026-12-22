const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
const page = read('lab.html')
// Chỉ đọc bốn tệp mẫu cố định, không dùng đường dẫn từ yêu cầu để mở tệp.
const documents = new Map([
  ['/public/cach-tinh-diem.txt',()=>read('public/cach-tinh-diem.txt')],
  ['/public/phuc-khao.txt',()=>read('public/phuc-khao.txt')],
  ['/private/diem.csv',()=>read('private/diem.csv').trim()],
  ['/private/xet-lai.csv',()=>read('private/xet-lai.csv').trim()]
])
const scenarios = new Set(['cach-tinh-diem.txt','phuc-khao.txt','../private/diem.csv','../private/xet-lai.csv','khac.txt'])
module.exports=http.createServer((req,res)=>{
  function send(code,body,type='text/plain'){
    res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'})
    res.end(body)
  }
  if(req.method!=='GET')return send(405,'GET only')
  if(req.url==='/')return send(200,page,'text/html')
  if(!req.url.startsWith('/download?'))return send(404,'404')
  const params=new URLSearchParams(req.url.slice(10))
  const name=params.get('file')
  if(params.size!==1||!scenarios.has(name))return send(400,'Chỉ hỗ trợ 5 tình huống trong bài.')
  // Quan sát đích trong kho ảo. Không dùng đích này với API hệ thống tệp.
  const key=path.posix.resolve('/public',name)
  const status=documents.has(key)?200:404
  console.log(new Date().toISOString(),'LAB',status,key)
  try{send(status,documents.get(key)?.()??'Không có tệp mẫu.')}catch{send(500,'Không đọc được tệp mẫu.')}
})
