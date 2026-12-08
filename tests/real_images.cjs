/* Optional local-only integration test. Never packages source images or paths. */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
(async()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'private-validation','manifest.json')));
 const files=manifest.map(x=>({name:x.name,mimeType:x.name.endsWith('.png')?'image/png':'image/jpeg',buffer:fs.readFileSync(x.source)}));
 const images=manifest.map((x,i)=>({id:i,file_name:x.name,width:x.width,height:x.height}));
 const annotations=images.map(im=>({id:im.id,image_id:im.id,category_id:1,bbox:[20,20,100,80]}));
 const doc={images,annotations,categories:[{id:1,name:'synthetic-test-box'}]};
 const candidate=JSON.parse(JSON.stringify(doc));candidate.annotations[0].bbox[0]+=10;
 candidate.annotations[1].bbox=[images[1].width-10,20,100,80];
 const browser=await chromium.launch({executablePath:process.env.LABELDELTA_BROWSER||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const started=Date.now();
 try{
 const ctx=await browser.newContext({offline:true,acceptDownloads:true}),page=await ctx.newPage();
 await page.goto(pathToFileURL(path.join(root,'dist','LabelDelta.html')).href);
 for(const [name,data] of [['A',doc],['B',candidate]]){
   await page.locator('#files-'+name).setInputFiles([...files,{name:'annotations.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))}]);
   await page.locator('[data-audit='+name+']').click();
   await page.waitForFunction(()=>document.querySelector('#progress').hidden,{timeout:60000});
 }
 await page.locator('[data-tab=compare]').click();await page.locator('#run-compare').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden);
 await page.locator('[data-tab=overview]').click();const next=page.waitForEvent('download');await page.locator('#export-json').click();const dl=await next;const reportPath=path.join(root,'private-validation','report.json');await dl.saveAs(reportPath);const r=JSON.parse(fs.readFileSync(reportPath));
 assert.equal(r.A.stats.images,20);assert.equal(r.A.stats.errors,0);assert.equal(r.B.stats.errors,1);
 assert.equal(r.B.issues.filter(i=>i.code==='out-of-bounds').length,1);
 assert.equal(r.comparison.changes.filter(c=>c.type==='box-moved').length,1);
 assert.equal(r.comparison.changes.filter(c=>c.type==='box-removed').length,1);
 assert.equal(r.comparison.changes.filter(c=>c.type==='box-added').length,1);
 for(const [i,item]of manifest.entries()){
   const rec=r.A.records.find(x=>x.path===item.name);assert.equal(rec.hash,item.sha256);assert.equal(rec.width,item.width);assert.equal(rec.height,item.height);
   assert.equal(crypto.createHash('sha256').update(fs.readFileSync(item.source)).digest('hex'),item.sha256);
 }
 const result={date:new Date().toISOString(),passed:true,imageCount:20,totalBytes:manifest.reduce((s,x)=>s+x.bytes,0),elapsedMs:Date.now()-started,sourceUnchanged:true,decodedDimensionsMatchPillow:true,sha256MatchesPython:true,baselineErrors:0,candidateErrors:1,comparisonChanges:3,scope:'Real local images with synthetic annotations. Validates decoding, hashing and controlled geometry changes only; not semantic annotation accuracy or market demand.',sourceImagesIncludedInRelease:false};
 fs.writeFileSync(path.join(root,'artifacts','real-image-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));await ctx.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
