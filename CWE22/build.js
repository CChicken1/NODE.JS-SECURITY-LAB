const fs=require('node:fs')
const files=new Map(['cach-tinh-diem.txt','phuc-khao.txt'].map(name=>[name,fs.readFileSync(__dirname+'/public/'+name,'utf8')]))
const sample=Object.fromEntries([...files].map(([n,v])=>['public/'+n,v.replace(/^\uFEFF/,'')]))

const html=fs.readFileSync(__dirname+'/template.html','utf8')
fs.writeFileSync(__dirname+'/index.html',html.replace('/*DATA*/',()=>JSON.stringify(sample).replaceAll('<','\\u003c')))

