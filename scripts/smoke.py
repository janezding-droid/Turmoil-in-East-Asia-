from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
os.chdir(Path(__file__).resolve().parents[1])
with sync_playwright() as pw:
 opts={'headless':True,'args':['--disable-webgl']}
 chrome=Path('C:/Program Files/Google/Chrome/Application/chrome.exe')
 if chrome.exists():opts['executable_path']=str(chrome)
 b=pw.chromium.launch(**opts)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 page.context.set_offline(True)
 page.on('dialog',lambda d:d.accept())
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(Path('index.html').resolve().as_uri())
 E=page.evaluate
 for i,id in enumerate(['ROC','PRC','JPN','USA','UK','SOV']):
  page.set_viewport_size({'width':390,'height':844} if i%2==0 else {'width':844,'height':390})
  E('id=>{pickFaction=id;begin(null)}',id)
  for cmd in ['open-pool','open-log','open-airsea','open-diplo','open-recruit','open-research','industry','theater','mode','mode','mode']:
   E('s=>{byId(s).click();closePopup()}',cmd)
  if id=='ROC':
   E("""()=>{let a=state.airWings.find(a=>a.faction==='ROC');fly(a,'drop');if(!flight)throw Error('drop');let key=Array.from(flight.keys)[0];landAt(key);if(unitAt(key)?.faction!=='ROC'||!a.acted)throw Error('air choice')}""")
   E('theater();byId("auto").click();byId("done").click()')
  for j in range(5 if i<2 else 3):
   E("byId('event-modal').classList.remove('show');requestTurn()")
   assert E('globalThis.lastEngine')=='worker'
   assert E('state.turn')==j+2
  before=E('JSON.stringify({...slimState(state),savedAt:0})')
  page.reload()
  page.click('#ts-btn-continue',timeout=8000)
  assert before==E('JSON.stringify({...slimState(state),savedAt:0})')
  print(id,E('state.turn'),E('stats()'),errors)
 assert not errors,errors
 b.close()
