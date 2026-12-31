import { chromium } from '@playwright/test';
const [,,out,slow,tier]=process.argv; const b=await chromium.launch({channel:'chromium',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']}), c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1}), p=await c.newPage();
if(+slow>1){const s=await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate',{rate:+slow});}
const go=async id=>{await p.evaluate(id=>{const r=document.getElementById(id);scrollTo(0,r.offsetTop+innerHeight*2.1)},id);await p.waitForTimeout(3000);};
const press=(id,n)=>p.locator('#'+id).getByRole('button',{name:n}).or(p.locator('#'+id).getByRole('radio',{name:n})).first().click();
await p.goto('http://localhost:3100/'+(tier?'?tier='+tier:'')); await p.waitForTimeout(1500);
const T=()=>p.evaluate(()=>document.documentElement.className+' '+(window.__engine?.tier??''));
await go('fleetright'); for(let i=0;i<14;i++) await press('fleetright',/Close a room/); await p.waitForTimeout(400); await press('fleetright',/Inspect/); await p.waitForTimeout(2800); await p.screenshot({path:`.shots/${out}-f.png`}); console.log(out,await T());
await go('inferscale'); await press('inferscale',/Chat first/); await p.waitForTimeout(1500); await press('inferscale',/Run the/); await p.waitForTimeout(5000); await p.screenshot({path:`.shots/${out}-i.png`}); console.log(out,await T()); await b.close();
