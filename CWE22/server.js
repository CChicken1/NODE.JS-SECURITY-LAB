const http = require('node:http')
const path = require('node:path')
const page = require('node:fs').readFileSync(path.join(__dirname,'index.html'))
// Chỉ máy chủ quyết định nội dung nào được phép tải.
const fs=require('node:fs')
const files=new Map(['cach-tinh-diem.txt','phuc-khao.txt'].map(name=>[name,fs.readFileSync(__dirname+'/public/'+name,'utf8')]))

const server = http.createServer((req,res)=>{
  const send = (status,type,data)=>{
    res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(data)
  }
  if(req.method !== 'GET') return send(405,'text/plain','GET only')
  const [route,...query] = req.url.split('?')
  if(route === '/') return send(200,'text/html',page)
  if(route !== '/download') return send(404,'text/plain','404')
  const names = new URLSearchParams(query.join('?')).getAll('file')
  const name = names[0] || ''
  if(names.length !== 1 || !name || name.length>120) return send(400,'text/plain','Cần một tên tệp dài 1–120 ký tự.')
  if(!files.has(name)){
    console.warn(new Date().toISOString(),'DENY 403',JSON.stringify(name))
    return send(403,'text/plain','Tên tệp nằm ngoài danh sách cho phép.')
  }
  res.setHeader('Content-Disposition','attachment; filename="' + name + '"')
  send(200,'text/plain',files.get(name))
})
if(require.main === module){
  server.once('error',err=>{
    if(err.code!=='EADDRINUSE') throw err
    console.log('Cổng đang bận. Đang chọn cổng trống…')
    server.listen(0,'127.0.0.1')
  })
  server.once('listening',()=>{
    const url='http://127.0.0.1:'+server.address().port
    console.log('Mở trong trình duyệt / Open in browser: '+url)
    if(process.argv.includes('--open') && process.platform==='win32')
      require('node:child_process').execFile('explorer.exe',[url])
  })
  server.listen(3224,'127.0.0.1')
}
module.exports = server

