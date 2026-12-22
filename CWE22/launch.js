require('./sync-demo')
const path=require('node:path')
const fs=require('node:fs')
async function start(server,port,file){
  const base='http://127.0.0.1:'
  try{
    const r=await fetch(base+port,{signal:AbortSignal.timeout(1500)})
    if(r.ok && Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(path.join(__dirname,file))))return base+port
  }catch{}
  await new Promise((resolve,reject)=>{
    server.once('error',e=>{
      if(e.code!=='EADDRINUSE')return reject(e)
      server.once('error',reject)
      server.listen(0,'127.0.0.1')
    })
    server.once('listening',resolve)
    server.listen(port,'127.0.0.1')
  })
  return base+server.address().port
}
async function launch(){
  const before=await start(require('./lab'),3225,'lab.html')
  const url=await start(require('./server'),3224,'index.html')
  console.log('TRUOC VA: '+before)
  console.log('SAU VA: '+url)
  if(process.argv.includes('--no-open'))return
  const browser=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>fs.existsSync(p))
  if(!browser)throw Error('Chrome/Edge unavailable')
  const child=require('node:child_process').spawn(browser,['--new-window',before,url],{detached:true,stdio:'ignore'})
  child.on('error',console.error)
  child.unref()
}
launch().catch(console.error)

