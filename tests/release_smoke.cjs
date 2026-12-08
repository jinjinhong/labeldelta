const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),release=path.join(root,'release');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'labeldelta-release-'));
 const browser=await chromium.launch({executablePath:process.env.LABELDELTA_BROWSER||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
  for(const line of fs.readFileSync(path.join(release,'SHA256SUMS.txt'),'utf8').trim().split('\n')){const[hash,name]=line.split('  ');assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(release,name))).digest('hex'),hash);}
  execFileSync('python3',['-m','zipfile','-e',path.join(release,'LabelDelta-0.1.0-portable.zip'),tmp]);
  const ctx=await browser.newContext({offline:true,acceptDownloads:true,viewport:{width:1440,height:1000}}),page=await ctx.newPage();
  await page.goto(pathToFileURL(path.join(tmp,'START_HERE.html')).href);
  assert.equal(await page.locator('a.secondary').count(),0);
  await page.screenshot({path:path.join(root,'artifacts','release-start.png'),fullPage:true});
  await page.locator('a.primary').click();await page.locator('#load-demo').click();await page.waitForFunction(()=>document.querySelector('#progress').hidden,{timeout:45000});
  assert.equal(await page.locator('#nav-changes').textContent(),'4');
  const dl=page.waitForEvent('download');await page.locator('#export-json').click();const d=await dl;const output=path.join(tmp,'result.json');await d.saveAs(output);const data=JSON.parse(fs.readFileSync(output));assert.equal(data.B.stats.errors,1);
  fs.writeFileSync(path.join(root,'artifacts','release-smoke.json'),JSON.stringify({date:new Date().toISOString(),passed:true,checks:['Archive SHA-256 verified','Portable ZIP extracted to fresh temporary directory','Launch page has no unconfigured checkout','file:// app runs offline after extraction','Demo result and JSON download validated'],appSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(tmp,'LabelDelta.html'))).digest('hex')},null,2));
  await ctx.close();console.log('Release smoke passed: archive, checksums, offline launch, demo, export.');
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
