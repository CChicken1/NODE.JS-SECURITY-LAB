const fs = require('node:fs')
const path = require('node:path')
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8')
const html = read('Truoc-va.html')
const pattern = /^const samples=(.+)$/m
const samples = JSON.parse(html.match(pattern)[1])
for(const name of ['private/diem.csv','private/xet-lai.csv']){
  samples[name] = read(name).trim()
}
const data = JSON.stringify(samples).replaceAll('<','\\u003c')
fs.writeFileSync(path.join(__dirname,'Truoc-va.html'),html.replace(pattern,()=> 'const samples='+data))
