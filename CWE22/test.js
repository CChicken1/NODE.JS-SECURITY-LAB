const server=require('./server')
const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync(__dirname+'/'+n,'utf8').replace(/^\uFEFF/,'')
server.listen(0,'127.0.0.1',async()=>{
try{
const base='http://127.0.0.1:'+server.address().port
const html=await (await fetch(base)).text()
assert.doesNotMatch(html,/SV02|Qu?c Huy|Ch? duy?t|Ch?a ??t/)
for(const path of ['/private/diem.csv','/private/xet-lai.csv'])assert.equal((await fetch(base+path)).status,404)
new Function(html.split('<script>')[1].split('</script>')[0])
for(const [query,status] of [['file=cach-tinh-diem.txt',200],['file=phuc-khao.txt',200],['file=..%2Fprivate%2Fdiem.csv',403],['file=..%2Fprivate%2Fxet-lai.csv',403],['file=khac.txt',403],['file=a&file=b',400],['',400]]){
const r=await fetch(base+'/download?'+query)
assert.equal(r.status,status)
const body=await r.text()
assert(!body.includes('SV02'))
if(status===200)assert.equal(body,read('public/'+query.slice(5)))
if(status===403)assert.equal(body,'Tên tệp nằm ngoài danh sách cho phép.')
console.log('PASS',status,query)
}
for(const line of read('private/diem.csv').trim().split(/\r?\n/).slice(1)){
const [id,,a,b,c,d,e]=line.split(',')
assert.equal((2*a+3*b+5*c)/10,Number(d))
assert.equal(e,d>=5?'Đạt':'Chưa đạt')
console.log('PASS',id)
}
}finally{server.close()}
})
