const assert=require('node:assert/strict')
const read=file=>require('node:fs').readFileSync(require('node:path').join(__dirname,file),'utf8').trim()
const rows=file=>read(file).split(/\r?\n/).slice(1).map(line=>line.split(','))
const grades=rows('private/diem.csv')
const byId=new Map(grades.map(r=>[r[0],r]))
assert.equal(byId.size,grades.length,'Mã sinh viên trùng')
for(const [id,name,old] of rows('private/xet-lai.csv')){
 assert.equal(byId.get(id)[1],name)
 assert.equal(byId.get(id)[4],old)
}
const servers=[require('./lab'),require('./server')]
async function run(){
 const urls=[]
 for(const server of servers){
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
   const url='http://127.0.0.1:'+server.address().port
   urls.push(url)
   const html=await (await fetch(url)).text()
   new Function(html.split('<script>')[1].split('</script>')[0])
   assert(!html.includes('Sinh viên B'))
   assert.equal((await fetch(url+'/private/diem.csv')).status,404)
 }
 for(const [file,a,b] of [['cach-tinh-diem.txt',200,200],['../private/diem.csv',200,403],['phuc-khao.txt',200,200],['../private/xet-lai.csv',200,403],['khac.txt',404,403]]){
   const responses=await Promise.all(urls.map(url=>fetch(url+'/download?'+new URLSearchParams({file}))))
   assert.deepEqual(responses.map(r=>r.status),[a,b])
   const bodies=await Promise.all(responses.map(r=>r.text()))
   if(b===200)assert.equal(bodies[0],bodies[1])
   if(file.endsWith('.csv'))assert.equal(bodies[0],read(file.slice(3)))
   assert(!bodies[1].includes('SV02'))
   console.log('PASS',file,a,b)
 }
 assert.equal((await fetch(urls[0]+'/download?file=other')).status,400)
}
run().finally(()=>servers.forEach(s=>s.close()))
