const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LABELDELTA_BROWSER||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const results=[];
 try{
 const ctx=await browser.newContext({offline:true,acceptDownloads:true}),page=await ctx.newPage();
 await page.goto(pathToFileURL(path.join(root,'dist','LabelDelta.html')).href);
 const image=fs.readFileSync(path.join(root,'examples','coco-baseline','images','sample.png'));
 const doc={images:[],categories:[{id:1,name:'car'}],annotations:[]},files=[];
 for(let i=0;i<300;i++){const name='sample_'+i+'.png';doc.images.push({id:i,file_name:name,width:240,height:160});doc.annotations.push({id:i,image_id:i,category_id:1,bbox:[1,1,20,20]});files.push({name,mimeType:'image/png',buffer:image});}
 await page.locator('#files-A').setInputFiles([...files,{name:'annotations.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))}]);
 await page.locator('[data-audit=A]').click();await page.locator('#cancel').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden);
 assert((await page.locator('#toast').textContent()).includes('取消'));assert(await page.locator('#export-json').isDisabled());results.push({name:'cancel image processing leaves no partial result',passed:true});
 const started=Date.now();await page.locator('[data-audit=A]').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden,{timeout:60000});
 await page.locator('[data-tab=issues]').click();assert.equal(await page.locator('#issue-body tr').count(),40);await page.locator('#issue-pagination [data-page=next]').click();assert((await page.locator('#issue-pagination').textContent()).includes('2 /'));results.push({name:'300-image decode and 299 duplicate warnings paginate',passed:true,elapsedMs:Date.now()-started});
 await page.locator('[data-tab=overview]').click();
 const badName='<img src=x onerror=alert(1)>.png';
 const malicious={images:[{id:1,file_name:badName,width:100,height:100}],categories:[{id:1,name:'<script>boom</script>'}],annotations:[{id:1,image_id:1,category_id:1,bbox:[90,0,20,20]}]};
 await page.locator('#files-A').setInputFiles([{name:'evil.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(malicious))}]);await page.locator('[data-audit=A]').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden);await page.locator('[data-tab=issues]').click();assert.equal(await page.locator('#issue-body img').count(),0);assert((await page.locator('#issue-body').textContent()).includes(badName));results.push({name:'untrusted file and class names render as text',passed:true});
 await page.locator('[data-tab=overview]').click();const oversized=Buffer.alloc(25*1024*1024+1,32);await page.locator('#files-A').setInputFiles([{name:'huge.json',mimeType:'application/json',buffer:oversized}]);await page.locator('[data-audit=A]').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden);assert((await page.locator('#toast').textContent()).includes('25 MiB'));results.push({name:'oversized JSON rejected before parsing',passed:true});
 const dense={images:[],categories:[{id:1,name:'car'}],annotations:[]};
 for(let i=0;i<100;i++){dense.images.push({id:i,file_name:'dense_'+i+'.png',width:1000,height:1000});for(let j=0;j<500;j++)dense.annotations.push({id:i*500+j,image_id:i,category_id:1,bbox:[j%20*10,Math.floor(j/20)*10,300,300]});}
 for(const name of ['A','B']){await page.locator('#files-'+name).setInputFiles([{name:'dense.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(dense))}]);await page.locator('[data-audit='+name+']').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden,{timeout:60000});}
 await page.locator('[data-tab=compare]').click();await page.locator('#run-compare').click();await page.locator('#cancel').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden);assert((await page.locator('#toast').textContent()).includes('取消'));assert(await page.locator('#export-diff-2').isDisabled());results.push({name:'CPU-heavy comparison worker can be cancelled without freezing UI',passed:true});
 fs.writeFileSync(path.join(root,'artifacts','adversarial-results.json'),JSON.stringify({date:new Date().toISOString(),total:results.length,results},null,2));console.log(JSON.stringify(results,null,2));await ctx.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
