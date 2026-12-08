/* Dev mode recipes: the steps that reach each state shown in the Sprint 4 coverage review.
   Generated on 8 December 2026 from the review's capture scripts (the same steps that took its prototype
   screenshots), then kept here by hand. Each entry runs through DEVP (devshim.js). */
DEVR.ff = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const ff = async(sc='returning',fn='')=>{ await ev(([sc,fn])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc('tab:book');A['open-booking']();const b=D().booking; if(fn) (new Function('b',fn))(b); render();},[sc,fn]); await w(500); };
const NN = "b.from='NYP';b.to='WAS';";
const EE = "b.from=null;b.to=null;";
const info = {};
return {
  "FF.1": async()=>{ await ff('returning',EE); },
  "FF.2": async()=>{ await ff('returning',EE+"b.trip='rt';b.ret=b.dep;"); },
  "FF.3": async()=>{ await ff('returning',NN); },
  "FF.5": async()=>{ await ff('returning',EE); await click('[data-a="find-trains"]',600); },
  "FF.6": async()=>{ await ff('returning',"b.from='NYP';b.to=null;"); await click('[data-a="find-trains"]',600); },
  "FF.9": async()=>{ await ff('returning',EE); await ev(()=>{V3_PLACES.autotrain();}); },
  "FF.10": async()=>{ await ff('passrider',EE+"b.prType='leisure';"); },
  "FF.11": async()=>{ await ff('passrider',NN+"b.prType='business';"); },
  "FF.12": async()=>{ await ff('passrider',"b.from='LOR';b.to='SFA';b.prType='leisure';"); await ev(()=>{const b=D().booking;b.prType='business';b.notice=null;clearAutoTrainIfBlocked(b);render();}); },
  "FF.13": async()=>{ await ff('passrider',EE); await ev(()=>{document.querySelector('#device #ff-mode-pr').click();}); await w(400); await ev(()=>document.activeElement.blur()); },
  "FF.17": async()=>{ await ff('returning',EE+"b.pax.senior=1;b.pax.child=1;b.disc='military';"); },
  "FF.18": async()=>{ await ff('returning',NN); await ev(()=>{setCodeText(D().booking,'HALF');render();}); },
  "FF.19": async()=>{ await ff('returning',NN); await ev(()=>{setCodeText(D().booking,'EXP1');render();}); await click('[data-a="find-trains"]',1500); },
  "FF.21": async()=>{ await ff('returning',NN+"b.pay='points';"); },
  "FF.22": async()=>{ await ff('guest',EE+"b.pay='points';"); },
  "FF.23": async()=>{ await ff('returning',EE+"b.pax.adult=2;b.assistOn=true;b.ask={'adult-1':true,'adult-2':true};b.assist.cat='disability';b.assist.dis=['mobility'];b.assistDone=true;"); await ev(()=>{const b=D().booking;const m=blankAssist();m.cat='companion';b.ta['adult-2']={m,done:true};render();}); },
  "FF.24": async()=>{ await ff('triplink',EE); },
  "FF.25": async()=>{ await ff('triplink',EE); await ev(()=>{document.querySelector('#device #ff-mode-corporate').click();}); await w(400); await ev(()=>document.activeElement.blur()); },
  "FF.29": async()=>{ await ff('passrider',EE+"b.prType=null;"); },
  "FF.32": async()=>{ await ff('passrider',NN+"b.prType='leisure';b.assistOn=true;b.ask={'pr-you':true};"); await ev(()=>{const b=D().booking;const m=blankAssist();m.cat='disability';m.dis=['mobility'];setAssistRec(b,'pr-you',m);render();}); },
  "FF.4": async()=>{ await ff('returning',NN+"b.dep='2026-11-05';"); },
  "FF.7": async()=>{ await ff('returning',NN+"b.dep='2026-11-05';"); },
  "FF.8": async()=>{ await ff('returning',NN+"b.dep='2026-11-05';"); await ev(()=>{V().net='slow6';}); await p.locator(D+'[data-a="find-trains"]').click(); await w(300); await click('[data-a="cancel-busy"]',300); },
  "FF.14": async()=>{ await ff('passrider',EE); await ev(()=>{document.querySelector('#device #ff-mode-pr').click();}); await w(400); await ev(()=>{const i=[...document.querySelectorAll('#device .pane__foot [role="switch"], #device .pane__foot input[type=checkbox]')][0]; i.click();}); await w(400); await ev(()=>document.activeElement.blur()); },
  "FF.16": async()=>{ await ff('returning',EE+"b.trip='rt';b.dep='2026-11-05';b.ret='2026-11-10';"); },
  "FF.20": async()=>{ await ff('returning',"b.from='NYP';b.to='BOS';"); await ev(()=>{setCodeText(D().booking,'DATE');render();}); await click('[data-a="find-trains"]',1500); },
  "FF.26": async()=>{ await ff('triplink',"b.from='LOR';b.to='SFA';"); await click('[data-a="find-trains"]',900); },
  "FF.27": async()=>{ await ff('passrider',EE+"b.prType='leisure';"); },
  "FF.28": async()=>{ await ff('returning',EE); },
  "FF.30": async()=>{ await ff('passrider',NN+"b.prType='leisure';"); }
}; })(DEVP);

DEVR.st = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const ff = async(sc='returning',fn='',L={})=>{ await ev(([sc,fn,L])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;Object.assign(loc(),L);goLoc('tab:book');A['open-booking']();const b=D().booking; if(fn) (new Function('b',fn))(b); render();},[sc,fn,L]); await w(600); };
const EE = "b.from=null;b.to=null;";
const ss = async(fn=EE,L={},sc='returning')=>{ await ff(sc,fn,L); await click('#ff-from',900); };
const setq = async q=>{ await ev(q=>{const r=routeAt(selIndex()); r.u.d=r.u.d||{}; r.u.d.q=q; render();},q); await w(500); };
const info = {};
return {
  "ST.1": async()=>{ await ss(); },
  "ST.2": async()=>{ await ss(); await setq('Lorton'); },
  "ST.3": async()=>{ await ss(); await setq('Zzzz'); },
  "ST.3kb": async()=>{ await ss(); const i=p.locator(D+'.ss-search input').first(); await i.click(); await w(400); await i.type('Zzzz',{delay:30}); await w(700); },
  "ST.4": async()=>{ await ss(); await setq('Ch'); },
  "ST.5": async()=>{ await ff('returning',"b.from='NYP';b.to=null;"); await click('#ff-to',900); },
  "ST.6": async()=>{ await ff('returning',"b.from='NYP';b.to=null;"); await click('#ff-to',900); await click('.ads-stationrow__select[data-code="NYP"]',800); },
  "ST.6x": async()=>{ await ss("b.from='NYP';b.to='NYP';"); },
  "ST.7x": async()=>{ await ss(); await click('.pane__foot .ads-btn',900); await ev(()=>{document.activeElement&&document.activeElement.blur(); const h=document.querySelector('#device .ss-allhead'); h.scrollIntoView({block:'center'});}); },
  "ST.8": async()=>{ await ss(); await click('button:has-text("Clear recents")',700); },
  "ST.9": async()=>{ await ss(); await click('button:has-text("Clear recents")',700); await p.locator(D+'[data-dlg="1"]').first().click(); },
  "ST.9b": async()=>{ await ss(); await click('button:has-text("Clear recents")',700); await p.locator(D+'[data-dlg="1"]').first().click(); await w(200); await ev(()=>{kbSet(routeAt(selIndex()),false,true);}); },
  "ST.10": async()=>{ await ss(); await p.locator(D+'.ads-stationrow [data-a="fav"][aria-pressed="false"]').first().click(); },
  "ST.11": async()=>{ await ss(EE,{perm:'denied'}); await click('[role="tab"]:has-text("Map")',1500); await p.locator(D+'.map-pin').first().click({force:true}); await w(600); await click('[data-a="map-locate"]',700); await p.locator(D+'button:has-text("Open Settings")').first().click(); await w(700); },
  "ST.11a": async()=>{ await ss(EE,{perm:'denied'}); await click('[role="tab"]:has-text("Map")',1500); await click('[data-a="map-locate"]',700); },
  "ST.11b": async()=>{ await ss(EE,{perm:'ask'}); await click('[role="tab"]:has-text("Map")',1500); await click('[data-a="map-locate"]',700); },
  "ST.12": async()=>{ await ff('returning',EE,{perm:'precise'}); await p.locator(D+'#ff-from').first().click(); await w(350); await ev(()=>{const r=routeAt(selIndex()); r.u.near.token=0; }); },
  "ST.13": async()=>{ await ss(EE,{perm:'precise'}); await w(2500); },
  "ST.14": async()=>{ await ss(EE,{perm:'denied'}); },
  "ST.15": async()=>{ await ss(EE,{perm:'denied'}); await click('[data-a="open-settings"]',700); },
  "ST.16": async()=>{ await ss(); await click('[role="tab"]:has-text("Map")',1500); },
  "ST.17": async()=>{ await ss(); await click('[role="tab"]:has-text("Map")',1500); await p.locator(D+'.map-pin').first().click({force:true}); await w(600); },
  "ST.18": async()=>{ await ss(); await click('[role="tab"]:has-text("Map")',1500); const n=await p.locator(D+'.map-group').count(); if(!n){ await ev(()=>{const r=routeAt(selIndex()); r.u.map.z-=2; render();}); await w(500);} if(!(await p.locator(D+'.map-group').count())){ await ev(()=>{const r=routeAt(selIndex()); Object.assign(r.u.map,{lat:40.25,lon:-74.6,z:7}); render();}); await w(500);} await p.locator(D+'.map-group').first().click({force:true}); await w(700); },
  "ST.19": async()=>{ await ss(EE,{perm:'precise'}); await w(2000); await click('[role="tab"]:has-text("Map")',1500); await click('[data-a="map-locate"]',700); },
  "ST.20": async()=>{ await ss(EE+"b.prType='business';",{},'passrider'); await setq('Lorton'); },
  "ST.21": async()=>{ await ss(); await ev(()=>openInfo('station:WAS')); await w(900); },
  "ST.22": async()=>{ await ss(); await click('[role="tab"]:has-text("Map")',1500); await p.locator(D+'.map-pin').first().click({force:true}); await w(600); await ev(()=>openInfo('station:WAS')); await w(900); },
  "ST.23": async()=>{ await ss(); const i=p.locator(D+'.ss-search input').first(); await i.click(); await w(700); },
  "ST.24": async()=>{ await ss(); const i=p.locator(D+'.ss-search input').first(); await i.click(); await w(300); await i.type('Lorton',{delay:30}); await w(800); }
}; })(DEVP);

DEVR.dt = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const ff = async(sc='returning',fn='')=>{ await ev(([sc,fn])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc('tab:book');A['open-booking']();const b=D().booking; if(fn) (new Function('b',fn))(b); render();},[sc,fn]); await w(600); };
const go = async(sc,loc,fn='')=>{ await ev(([sc,loc,fn])=>{TB.v=1;TB.dev='iphone';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc(loc); if(fn){(new Function('b',fn))(D().booking);render();}},[sc,loc,fn]); await w(800); };
const prof = async(k,sc='returning')=>{ await go(sc,'profile'); await click(`[data-k="${k}"]`,900); };
const NN = "b.from='NYP';b.to='WAS';";
const draft = fn=>ev(fn=>{const s=sheet().stack.at(-1); (new Function('c',fn))(s.u.cal); render();},fn);
const ap = async(sc='returning')=>{ await ff(sc,NN); await click('#ff-coderow',900); };
const info = {};
return {
  "DT.1": async()=>{ await ff('returning',NN+"b.trip='ow';b.dep='2026-10-28';"); await click('#ff-dep',900); },
  "DT.2": async()=>{ await ff('returning',NN+"b.trip='ow';b.dep='2026-11-05';"); await click('#ff-dep',900); },
  "DT.3": async()=>{ await ff('returning',NN+"b.trip='ow';b.dep='2026-11-05';"); await click('#ff-dep',900); await click('[data-a="calx-clear"]',500); },
  "DT.3f": async()=>{ await ff('returning',NN+"b.trip='ow';b.dep='2026-11-05';"); await click('#ff-dep',900); await draft("c.dep=null;"); },
  "DT.4": async()=>{ await ff('returning',NN+"b.trip='rt';b.dep='2026-10-28';b.ret='2026-10-28';"); await click('#ff-dep',900); },
  "DT.5": async()=>{ await ff('returning',NN+"b.trip='rt';b.dep='2026-11-02';b.ret='2026-11-06';"); await click('#ff-dep',900); await click('[data-a="calx-clear"]',500); },
  "DT.5f": async()=>{ await ff('returning',NN+"b.trip='rt';b.dep='2026-11-02';b.ret='2026-11-06';"); await click('#ff-dep',900); await draft("c.dep=null;c.ret=null;"); },
  "DT.6": async()=>{ await ff('returning',NN+"b.trip='rt';b.dep='2026-10-28';b.ret='2026-10-28';"); await click('#ff-dep',900); await click('[data-k="day-2026-11-02"]',500); },
  "DT.6f": async()=>{ await ff('returning',NN+"b.trip='rt';b.dep='2026-10-28';b.ret='2026-10-28';"); await click('#ff-dep',900); await draft("c.dep='2026-11-02';c.ret=null;c.edit='ret';"); },
  "DT.7": async()=>{ await ff('returning',NN+"b.trip='rt';b.dep='2026-11-02';b.ret='2026-11-06';"); await click('#ff-dep',900); },
  "DT.8": async()=>{ await ff('returning',NN+"b.trip='ow';b.dep='2026-11-10';"); await click('#ff-dep',900); await click('[data-a="calx-addret"]',600); },
  "AP.1": async()=>{ await ap(); },
  "AP.2": async()=>{ await ap(); const i=p.locator(D+'#apc-in'); await i.click(); await i.type('HALF',{delay:30}); await w(400); },
  "AP.3": async()=>{ await ap(); const i=p.locator(D+'#apc-in'); await i.click(); await i.type('AB1',{delay:30}); await click('[data-a="apc-save"]',700); },
  "AP.4": async()=>{ await ap(); await click('[data-a="apc-details"]',900); },
  "AP.5": async()=>{ await ap(); await click('[data-a="apc-pick"]',600); },
  "AP.6": async()=>{ await ap(); await click('[data-a="code-info"]',900); },
  "AP.7": async()=>{ await ff('returning',NN); await ev(()=>{V().net='error';render();}); await click('#ff-coderow',900); },
  "AP.7slow": async()=>{ await ff('returning',NN); await ev(()=>{V().net='slow';render();}); await click('#ff-coderow',300); },
  "AP.8": async()=>{ await ff('returning',NN); await ev(()=>{D().coupons=[];render();}); await click('#ff-coderow',900); },
  "CP.1": async()=>{ await prof('row-coupons'); },
  "CP.4": async()=>{ await prof('row-coupons'); await click('[data-a="cpn-past"]',600); await click('.cpl__info',900); },
  "CP.5": async()=>{ await prof('row-coupons'); await click('[data-a="cpn-past"]',600); },
  "CP.1s": async()=>{ await prof('row-coupons'); },
  "CP.4s": async()=>{ await prof('row-coupons'); await click('[data-a="cpn-past"]',600); await click('.cpl__info',900); },
  "DS.1": async()=>{ await prof('row-disc'); },
  "DS.2": async()=>{ await prof('row-disc'); await p.click(`${D}label:has(input[value="rpa"])`); await w(400); const i=p.locator(D+'#rpa-id'); await i.click(); await i.type('123'); await click('.pane__foot .ads-btn',900); }
}; })(DEVP);

DEVR.tr = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const go = async(sc,fn='')=>{ await ev(([sc,fn])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null; if(fn){(new Function('b','d',fn))(D().booking,D());} goLoc('travelers'); if(fn){(new Function('b','d',fn))(D().booking,D());render();}},[sc,fn]); await w(800); };
const A1 = "b.assistDone=true;b.assistFromProfile=false;b.formLoaded=true;";
const info = {};
return {
  "TR.1": ()=>go('passrider',"b.prType='leisure';"),
  "TR.2": ()=>go('passrider',"b.prType='leisure';"),
  "TR.3": ()=>go('passrider',"b.prType='leisure';b.prPax={me:true,people:{jordan:1,maya:1},comp:2};"),
  "TR.4": ()=>go('passrider',"b.prType='leisure';b.prPax={me:true,people:{jordan:1,maya:1,sam:1},comp:4};"),
  "TR.5": ()=>go('passrider',"b.prType='leisure';b.prPax={me:false,people:{},comp:0};"),
  "TR.6": ()=>go('passrider',"b.prType='leisure';b.prPax={me:false,people:{},comp:1};"),
  "TR.7": ()=>go('passrider',"b.prType='leisure';b.prPax={me:false,people:{sam:1},comp:0};b.prKinds={'pr-sam':'child'};"),
  "TR.8": ()=>go('passrider',"b.prType='business';b.assist={cat:'disability',dis:['hearing'],wc:null,needs:['station']};b.assistDone=true;b.assistFromProfile=true;b.ask={'pr-you':true};b.assistOn=true;"),
  "TR.9": async()=>{ await go('passrider',"b.prType='leisure';"); await ev(()=>{const r=sheet().stack.at(-1); r.u.busyWhat='assist'; r.u.busyKey='pr-you'; r.u.busy=true; render();}); },
  "TR.10": async()=>{ await go('passrider',"b.prType='leisure';"); await click('.info-entry .ads-link',900); },
  "TR.11": ()=>go('returning'),
  "TR.12": async()=>{ await go('returning',"b.pax.senior=1;"); await click('#ffc-kids-h',500); },
  "TR.13": async()=>{ await go('returning',"b.pax.senior=1;"); await p.locator(D+'#td-adult-1').selectOption('military'); await w(600); },
  "TR.14": ()=>go('returning',"b.pax.adult=0;b.pax.child=1;"),
  "TR.15": async()=>{ await go('returning'); await click('#ffc-kids-h',400); await click('[data-a="youth-alone"]',900); },
  "TR.16": ()=>go('returning',"b.pax.adult=8;"),
  "TR.17": ()=>go('returning',"b.assist={cat:'disability',dis:['vision'],wc:null,needs:[]};"+A1+"b.ask={'adult-1':true};b.assistOn=true;"),
  "TR.18": ()=>go('returning',"b.pax.adult=2;b.assist={cat:'disability',dis:['vision'],wc:null,needs:[]};"+A1+"b.ta={'adult-2':{m:{cat:'companion',dis:[],wc:null,needs:['station']},done:true}};b.ask={'adult-1':true,'adult-2':true};b.assistOn=true;"),
  "TR.19": ()=>go('assist'),
  "TR.20": ()=>go('returning',"b.pax.adult=2;b.ta={'adult-2':{m:{cat:'companion',dis:[],wc:null,needs:['station']},done:true}};b.ask={'adult-2':true};b.assistOn=true;b.formLoaded=true;"),
  "TR.21": ()=>go('triplink'),
  "TR.22": ()=>go('passrider-nopass'),
  "TR.23": ()=>go('passrider-retiree'),
  "TR.24": ()=>go('passrider-spouse'),
  "TR.25": ()=>go('passrider-dependent'),
  "TR.26": ()=>go('passrider-minor',"b.intent='pr';b.prType='leisure';b.prPax={me:true,people:{},comp:0};"),
  "TR.27": ()=>go('passrider-minor',"b.intent='pr';b.prType='leisure';b.prPax={me:true,people:{alex:1},comp:0};")
}; })(DEVP);

DEVR.as = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const go = async(sc,loc,fn='')=>{ await ev(([sc,loc,fn])=>{TB.v=1;TB.dev='iphone';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc(loc); if(fn){(new Function('b',fn))(D().booking);render();}},[sc,loc,fn]); await w(800); };
const asst = async(sc='returning',fn='',t='adult-1')=>{ await go(sc,'travelers',fn); await click(`#tc-${t} [data-a="assist-answer"], #tc-${t} [data-a="assist-edit"]`,900); };
const cat = async v=>{ await p.click(`${D}label:has(input[name$="-cat"][value="${v}"])`); await w(500); };
const lab = async t=>{ await p.locator(D+`.pane:last-child label:has-text("${t}")`).first().click(); await w(500); };
const setd = async o=>{ await ev(o=>{const r=sheet().stack.at(-1); Object.assign(r.u.d,o); r.u.dirty=true; render();},o); await w(400); };
const save = ()=>click('.pane__foot [data-a="assist-confirm"]',700);
const two = "b.pax.adult=2;b.ask={'adult-1':true,'adult-2':true};b.assistOn=true;b.assist={cat:'disability',dis:['vision'],wc:null,needs:[],animal:null};b.assistDone=true;";
const prof = async(sc='returning',fn='')=>{ await go(sc,'profile'); if(fn){await ev(fn=>{(new Function('d',fn))(D());render();},fn); await w(300);} await click(`[data-k="row-assist"]`,900); };
const info = {};
return {
  "AS.1": async()=>{ await asst(); },
  "AS.2": async()=>{ await asst(); await cat('disability'); },
  "AS.3": async()=>{ await asst(); await cat('disability'); await lab('Reduced mobility'); },
  "AS.4": async()=>{ await asst(); await cat('disability'); await save(); },
  "AS.5": async()=>{ await asst(); await cat('disability'); await lab('Reduced mobility'); await save(); },
  "AS.6": async()=>{ await asst(); await cat('disability'); await setd({dis:['mobility'],wc:'no',needs:['seat','animal'],animal:'large'}); await p.click('#device label:has(input[data-f="wc"][value="yes"])'); await w(700); },
  "AS.7": async()=>{ await asst(); await cat('station'); },
  "AS.8": async()=>{ await asst(); await cat('disability'); await lab('Blind/vision loss'); await lab('Reduced mobility'); await cat('station'); },
  "AS.9": async()=>{ await asst(); await cat('disability'); await click('.pane:last-child .ads-navbar [data-a="back"]',700); },
  "AS.10": async()=>{ await asst(); },
  "AS.11": async()=>{ await asst(); await cat('disability'); await lab('Blind/vision loss'); },
  "AS.12": async()=>{ await asst('returning',two,'adult-2'); await cat('companion'); },
  "AS.13": async()=>{ await asst('returning',"b.disc='military';"); await cat('disability'); await lab('Blind/vision loss'); await save(); },
  "AS.14": async()=>{ await asst('returning',two,'adult-2'); await cat('companion'); },
  "AS.15": async()=>{ await asst(); await cat('disability'); await lab('Reduced mobility'); await p.locator(D+'.pane:last-child .wcq label:has-text("Yes")').first().click(); await w(900); },
  "AS.16": async()=>{ await asst(); await cat('disability'); await lab('Blind/vision loss'); await lab('Large service animal'); await w(600); },
  "PA.1": async()=>{ await prof(); },
  "PA.2": async()=>{ await prof(); await cat('disability'); await lab('Reduced mobility'); await p.locator(D+'.pane:last-child .wcq label:has-text("Yes")').first().click(); await w(900); },
  "PA.2b": async()=>{ await prof(); await cat('disability'); await setd({dis:['mobility'],wc:'yes'}); },
  "PA.3": async()=>{ await prof(); await cat('station'); }
}; })(DEVP);

DEVR.pf = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const go = async(sc,loc)=>{ await ev(([sc,loc])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc(loc);render();},[sc,loc]); await w(800); };
const prof = async(k,sc='returning')=>{ await go(sc,'profile'); await click(`[data-k="${k}"]`,900); };
const scrollEnd = async()=>{ await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); s.scrollTop=s.scrollHeight;}); };
const vstart = async()=>{ await go('returning','profile'); await click('[data-k="row-email"]',900); };
const vcode = async()=>{ await vstart(); await p.fill(D+'#vf-new','newemail@gmail.com'); await click('[data-a="vf-newemail"]',1600); };
const info = {};
return {
  "PF.1": async()=>{ await go('returning','profile'); },
  "PF.4": async()=>{ await go('new','profile'); },
  "PF.3full": async()=>{ await go('passrider','profile'); },
  "PF.3": async()=>{ await go('passrider','profile'); await scrollEnd(); },
  "PF.6full": async()=>{ await go('assist','profile'); },
  "PF.6": async()=>{ await go('assist','profile'); await scrollEnd(); },
  "PF.2": async()=>{ await prof('row-mi'); await p.fill(D+'.pane:last-child input[type="text"]','J'); await click('.pane__foot .ads-btn--block',800); await p.locator(D+'.pdialog button:has-text("Save")').first().click(); await w(1400); info.pf2=await ev(()=>JSON.stringify(V().toast)); },
  "PF.5": async()=>{ await prof('row-disc'); await p.click(D+'label:has(input[name="disc"][value="military"])'); await w(300); await click('[data-a="disc-save"]',1400); info.pf5=await ev(()=>JSON.stringify(V().toast)); },
  "ED.1": async()=>{ await prof('row-mi'); },
  "ED.2": async()=>{ await prof('row-mi'); await p.fill(D+'.pane:last-child input[type="text"]','J'); await click('.pane__foot .ads-btn--block',800); },
  "ED.3": async()=>{ await prof('row-dob'); },
  "ED.4": async()=>{ await prof('row-dob'); await p.fill(D+'.pane:last-child input','02/30/1990'); await click('.pane__foot .ads-btn--block',800); },
  "ED.5": async()=>{ await prof('row-phone'); },
  "ED.6": async()=>{ await prof('row-phone'); await p.fill(D+'#ph-mobile','215'); await click('.pane__foot .ads-btn--block',800); },
  "ED.7": async()=>{ await prof('row-phone'); await p.click(`${D}label:has(input[name="ph-region"][value="intl"])`); await w(600); },
  "ED.8": async()=>{ await prof('row-address'); },
  "ED.9": async()=>{ await prof('row-address'); await click('[data-a="addr-remove"]',800); },
  "ED.10": async()=>{ await prof('row-employee','new'); },
  "ED.11": async()=>{ await prof('row-employee','new'); const ins=p.locator(D+'.pane:last-child input'); await ins.nth(0).fill('12345'); await ins.nth(1).fill('1'); await click('.pane__foot .ads-btn--block',800); },
  "ED.12": async()=>{ await prof('row-employee','passrider'); },
  "VF.1": async()=>{ await vstart(); },
  "VF.3": async()=>{ await vstart(); await p.fill(D+'#vf-new','jordan.rivera@'); await click('[data-a="vf-newemail"]',700); },
  "VF.2": async()=>{ await vcode(); },
  "VF.4": async()=>{ await vcode(); await p.fill(D+'#vf-code','123450'); await click('[data-a="vf-verify"]',1600); },
  "VF.5": async()=>{ await vcode(); await p.fill(D+'#vf-code','000000'); await click('[data-a="vf-verify"]',1600); info.vf5=await ev(()=>({st:nav().cover.status,cd:nav().cover.cooldown})); },
  "VF.6": async()=>{ await vcode(); await ev(()=>{ nav().cover.cooldown=0; render(); }); await click('[data-a="vf-resend"]',1600); },
  "VF.7": async()=>{ await vcode(); await ev(()=>{ nav().cover.cooldown=0; V().net='error'; render(); }); await click('[data-a="vf-resend"]',1800); info.vf7=await ev(()=>JSON.stringify(nav().cover.u.alert)); await ev(()=>{V().net='online'}); }
}; })(DEVP);

DEVR.cas = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const go = async(sc,loc,fn='')=>{ await ev(([sc,loc,fn])=>{TB.v=1;TB.dev='iphone';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc(loc); if(fn){(new Function('b',fn))(D().booking);render();}},[sc,loc,fn]); await w(800); };
const asst = async(sc='returning',fn='',t='adult-1')=>{ await go(sc,'travelers',fn); await click(`#tc-${t} [data-a="assist-answer"], #tc-${t} [data-a="assist-edit"]`,900); };
const cat = async v=>{ await p.click(`${D}label:has(input[name$="-cat"][value="${v}"])`); await w(500); };
const lab = async t=>{ await p.locator(D+`.pane:last-child label:has-text("${t}")`).first().click(); await w(600); };
const save = ()=>click('.pane__foot [data-a="assist-confirm"]',700);
const prof = async(sc='returning',fn='')=>{ await go(sc,'profile'); if(fn){await ev(fn=>{(new Function('d',fn))(D());render();},fn); await w(300);} await click(`[data-k="row-assist"]`,900); };
const three = "b.pax.adult=3;b.ask={'adult-1':true,'adult-2':true};b.assistOn=true;b.assist={cat:'disability',dis:['vision'],wc:null,needs:[],animal:null};b.assistDone=true;b.ta={'adult-2':{m:{cat:'companion',dis:[],wc:null,needs:['station']},done:true}};";
const P = "d.assist={cat:'disability',dis:['mobility'],wc:true,needs:['station','seat'],animal:null,dev:'manual'};d.discount={type:'pwd',rpa:''};d.booking=freshBooking(d);";
const info = {};
return {
  "B-wcNo-needs1": async()=>{ await asst(); await cat('disability'); await lab('Reduced mobility'); await p.locator(D+'.pane:last-child .wcq label:has-text("No")').first().click(); await w(900); },
  "B-needs2": async()=>{ await lab('I need an Amtrak wheelchair'); await click('[data-a="mob-next"]',700); },
  "B-needs-done": async()=>{ await lab('Yes, I need help'); await click('[data-a="mob-next"]',900); },
  "B-wcNo-allneeds": async()=>{ await lab('Station assistance'); const dis=await ev(()=>[...document.querySelectorAll('#device .pane:last-child [data-f="needs"]')].map(i=>i.value+':'+i.disabled+':'+i.checked).join(',')); info['B-wcNo-needs-flags']=dis; },
  "B-wcYes-sit": async()=>{ await asst(); await cat('disability'); await lab('Reduced mobility'); await p.locator(D+'.pane:last-child .wcq label:has-text("Yes")').first().click(); await w(900); await lab('I travel with a manual wheelchair'); await click('[data-a="mob-next"]',900); },
  "B-wcYes-seat-bring": async()=>{ await lab('Accessible seat'); },
  "B-wcYes-seat-excl": async()=>{ await lab('I travel with a power wheelchair'); await click('[data-a="mob-next"]',900); info['B-excl-flags']=await ev(()=>[...document.querySelectorAll('#device .pane:last-child [data-f="needs"]')].map(i=>i.value+':'+i.disabled+':'+i.checked).join(',')); await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); s.scrollTop=s.scrollHeight;}); },
  "B-saved-card": async()=>{ await save(); },
  "B-info": async()=>{ await asst(); await cat('disability'); await lab('Blind/vision loss'); await lab('Station assistance'); await click('.pane:last-child [data-topic="accessible-seats"]',800); },
  "B-info-closed": async()=>{ await click('[data-a="info-close"].ads-icon-btn',700); info['B-info-closed-state']=await st(); },
  "B-comp-full": async()=>{ await asst('returning',three,'adult-3'); },
  "B-offline-open": async()=>{ await go('returning','travelers'); await ev(()=>{V().net='offline';}); await click(`#tc-adult-1 [data-a="assist-answer"]`,900); },
  "B-slow-open": async()=>{ await go('returning','travelers'); await ev(()=>{V().net='slow6';}); await click(`#tc-adult-1 [data-a="assist-answer"]`,900); await ev(()=>{const b=document.querySelector('#tc-adult-1 .tassist');if(b)b.scrollIntoView({block:'center'});}); await w(200); },
  "B-slow-timeout": async()=>{ await w(6500); },
  "FF-offline": async()=>{ await go('returning','ff',"b.from='NYP';b.to='WAS';b.ask={'adult-1':true};b.assistOn=true;b.assist={cat:'disability',dis:['vision'],wc:null,needs:[],animal:null};b.assistDone=true;"); await ev(()=>{V().net='offline';}); await click('[data-a="find-trains"]',1200); },
  "FF-prefill": async()=>{ await go('returning','ff'); await ev(fn=>{(new Function('d',fn))(D());render();},P); await w(500); },
  "TR-prefill": async()=>{ await go('returning','ff'); await ev(fn=>{(new Function('d',fn))(D());goLoc('travelers');render();},P); await w(700); info['TR-prefill-b']=await ev(()=>JSON.stringify({a:D().booking.assist,done:D().booking.assistDone,fp:D().booking.assistFromProfile})); },
  "TR-pwdonly": async()=>{ await go('returning','ff'); await ev(()=>{const d=D(); d.assist=blankAssist(); d.discount={type:'pwd',rpa:''}; d.booking=freshBooking(d); goLoc('travelers'); render();}); await w(700); },
  "FF-pwdonly": async()=>{ await ev(()=>{goLoc('ff');render();}); await w(500); },
  "TR-guest": async()=>{ await go('guest','travelers'); },
  "P-needs1": async()=>{ await prof(); await cat('station'); await lab('Accessible seat'); },
  "P-needs2": async()=>{ await lab('I travel with my own collapsible wheelchair'); await click('[data-a="mob-next"]',700); },
  "P-station-back": async()=>{ await lab('Manual collapsible'); await click('[data-a="mob-next"]',900); },
  "P-station-saved": async()=>{ await click('.pane__foot [data-a="assist-save"]',1500); },
  "P-station-row": async()=>{ await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); const r=s.querySelector('[data-k="row-assist"]'); if(r) s.scrollTop+=r.getBoundingClientRect().top-s.getBoundingClientRect().top-300;}); },
  "P-dis-bring": async()=>{ await prof('returning',"d.discount={type:'military',rpa:''};"); await cat('disability'); await lab('Reduced mobility'); await p.locator(D+'.pane:last-child .wcq label:has-text("Yes")').first().click(); await w(900); await lab('I travel with a scooter'); await click('[data-a="mob-next"]',900); await lab('Accessible seat'); },
  "P-dis-animal": async()=>{ await lab('I travel with a manual wheelchair'); await click('[data-a="mob-next"]',900); info['P-excl-flags']=await ev(()=>[...document.querySelectorAll('#device .pane:last-child [data-f="needs"]')].map(i=>i.value+':'+i.disabled+':'+i.checked).join(',')); await lab('Accessible seat'); await w(300); await lab('Service animal'); },
  "P-info": async()=>{ await p.fill(D+'#mobq-satask','Guiding'); await lab('Medium'); await click('[data-a="mob-next"]',900); await click('.pane:last-child [data-topic="service-animals"]',800); },
  "P-info-closed": async()=>{ await click('[data-a="info-close"].ads-icon-btn',700); info['P-info-closed-state']=await st(); },
  "P-save-error": async()=>{ await ev(()=>{V().net='error';}); await click('.pane__foot [data-a="assist-save"]',1500); info['P-err-state']=await st(); info['P-err-disc']=await ev(()=>JSON.stringify([D().discount,D().assist])); await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); s.scrollTop=0;}); },
  "P-save-offline": async()=>{ await ev(()=>{V().net='offline';}); await click('.pane__foot [data-a="assist-save"]',1200); await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); s.scrollTop=0;}); },
  "P-save-slow": async()=>{ await ev(()=>{V().net='slow6';}); await click('.pane__foot [data-a="assist-save"]',1000); },
  "P-saved": async()=>{ await w(6000); await ev(()=>{V().net='online';}); await click('.pane:last-child [data-a="retry"]',1500); info['P-saved-data']=await ev(()=>JSON.stringify([D().discount,D().assist])); },
  "P-saved-row": async()=>{ await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); const r=s.querySelector('[data-k="row-assist"]'); if(r) s.scrollTop+=r.getBoundingClientRect().top-s.getBoundingClientRect().top-300;}); },
  "P-reopen": async()=>{ await click(`[data-k="row-assist"]`,900); },
  "P-missing-save": async()=>{ await prof(); await cat('disability'); await lab('Blind/vision loss'); await ev(()=>{const r=sheet().stack.at(-1); r.u.d.needs=['seat']; render();}); await click('.pane__foot [data-a="assist-save"]',1200); },
  "P-none-save": async()=>{ await prof(); await click('.pane__foot [data-a="assist-save"]',1200); info['P-none-data']=await ev(()=>JSON.stringify(D().assist)); }
}; })(DEVP);

DEVR.cff = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const ff = async(sc='returning',fn='')=>{ await ev(([sc,fn])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc('tab:book');A['open-booking']();const b=D().booking; if(fn) (new Function('b',fn))(b); render();},[sc,fn]); await w(500); };
const NN = "b.from='NYP';b.to='WAS';";
const info = {};
return {
  "offline": async()=>{ await ff('returning',NN); await ev(()=>{V().net='offline';render();}); await click('[data-a="find-trains"]',600); },
  "slow": async()=>{ await ff('returning',NN); await ev(()=>{V().net='slow';}); await click('[data-a="find-trains"]',600); },
  "timeout": async()=>{ await ff('returning',NN); await ev(()=>{V().net='slow6';}); await click('[data-a="find-trains"]',6800); },
  "code-error": async()=>{ await ff('returning',NN); await ev(()=>{setCodeText(D().booking,'HALF');V().net='error';render();}); await click('[data-a="find-trains"]',1500); },
  "code-second": async()=>{ await ff('returning',NN); await ev(()=>{setCodeText(D().booking,'EXP1');render();}); await click('[data-a="find-trains"]',1500); await click('[data-a="find-trains"]',1500); },
  "code-companion": async()=>{ await ff('returning',NN); await ev(()=>{setCodeText(D().booking,'60412233445566');render();}); await click('[data-a="find-trains"]',1500); },
  "guest-apply": async()=>{ await ff('guest',NN); await click('[data-a="code-open"]',800); },
  "code-applied": async()=>{ await ff('returning',NN); await ev(()=>{setCodeText(D().booking,'HALF');render();}); await click('[data-a="find-trains"]',1800); },
  "code-applied-back": async()=>{ await ev(()=>{ const sh=nav().sheet; console.log(sh&&sh.stack.map(x=>x.s)); }); await ev(()=>{ if(nav().sheet&&nav().sheet.stack.length>1){popTo(0);render();} else { A['open-booking'](); } }); },
  "code-changed": async()=>{ await ev(()=>{ D().booking.dep=addDays(TODAY_S,3); render(); }); },
  "rt-past": async()=>{ await ff('returning',NN+"b.trip='rt';b.dep=addDays(TODAY_S,5);b.ret=addDays(TODAY_S,9);"); await click('#ff-ret',800); },
  "code-plus-discount": async()=>{ await ff('returning',NN+"b.pax.senior=1;b.disc='military';"); await ev(()=>{setCodeText(D().booking,'HALF');render();}); }
}; })(DEVP);

DEVR.cst = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const ff = async(sc='returning',fn='',L={},net)=>{ await ev(([sc,fn,L,net])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;if(net)V().net=net;Object.assign(loc(),L);goLoc('tab:book');A['open-booking']();const b=D().booking; if(fn) (new Function('b',fn))(b); render();},[sc,fn,L,net]); await w(600); };
const EE = "b.from=null;b.to=null;";
const ss = async(fn=EE,L={},sc='returning',net)=>{ await ff(sc,fn,L,net); await click('#ff-from',900); };
const setq = async q=>{ await ev(q=>{const r=routeAt(selIndex()); r.u.d=r.u.d||{}; r.u.d.q=q; render();},q); await w(500); };
const acct = async(sc='returning')=>{ await ev(sc=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';VS[1]=makeVS(sc);V().toast=null;goLoc('tab:book');A['open-account']();render();},sc); await w(800); await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); if(s) s.scrollTop=s.scrollHeight;}); };
const info = {};
return {
  "near-unavailable": async()=>{ await ss(EE,{perm:'precise',device:'fail'}); await w(2500); },
  "near-services-off": async()=>{ await ss(EE,{perm:'precise',device:'off'}); await w(1500); },
  "near-data-fail": async()=>{ await ss(EE,{perm:'precise',data:'fail'}); await w(2500); },
  "near-none": async()=>{ await ss(EE,{perm:'precise',place:'yellowstone'}); await w(2500); },
  "near-far": async()=>{ await ss(EE,{perm:'precise',place:'statecollege'}); await w(2500); },
  "near-approx": async()=>{ await ss(EE,{perm:'approx'}); await w(2500); },
  "near-ask": async()=>{ await ss(EE,{perm:'ask'}); await w(1500); },
  "near-ask-new": async()=>{ await ss(EE,{perm:'ask'},'new'); await w(1500); },
  "near-offline": async()=>{ await ss(EE,{perm:'precise'},'returning','offline'); await w(1500); },
  "near-typing": async()=>{ await ss(EE,{perm:'precise'}); await w(2500); await setq('Phil'); },
  "q-B": async()=>{ await ss(); await setq('B'); },
  "q-Bos": async()=>{ await ss(); await setq('Bos'); },
  "q-Boston": async()=>{ await ss(); await setq('Boston'); },
  "q-Boston-place": async()=>{ await ss(); await setq('Boston'); await click('.ss-placerow',700); },
  "q-zip": async()=>{ await ss(); await setq('02115'); },
  "q-zip-place": async()=>{ await ss(); await setq('02115'); await click('.ss-placerow',700); },
  "q-landmark": async()=>{ await ss(); await setq('Fenway'); },
  "q-landmark-place": async()=>{ await ss(); await setq('Fenway'); await click('.ss-placerow',700); },
  "q-zip-offline": async()=>{ await ss(EE,{},'returning','offline'); await setq('02115'); },
  "q-Q": async()=>{ await ss(); await setq('Q'); },
  "q-Qx": async()=>{ await ss(); await setq('Qx'); },
  "new-user-ff": async()=>{ await ff('new'); },
  "new-user-ss": async()=>{ await ss('', {}, 'new'); },
  "returning-ff": async()=>{ await ff('returning'); },
  "fav-from-recent": async()=>{ await ss(); await p.locator(D+'.ads-stationrow [data-k^="fav-rec"]').first().click(); },
  "fav-removed": async()=>{ await ss(); await p.locator(D+'.ads-stationrow [data-a="fav"][aria-pressed="true"]').first().click(); },
  "map-nostation": async()=>{ await ss(); await click('[role="tab"]:has-text("Map")',1500); await ev(()=>{const r=routeAt(selIndex()); Object.assign(r.u.map,{lat:44.6,lon:-110.5,z:9}); render();}); },
  "map-offline": async()=>{ await ss(EE,{},'returning','offline'); await click('[role="tab"]:has-text("Map")',1500); },
  "map-fail": async()=>{ await ss(EE,{map:'fail'}); await click('[role="tab"]:has-text("Map")',1500); },
  "map-locate-ask": async()=>{ await ss(EE,{perm:'ask'}); await click('[role="tab"]:has-text("Map")',1500); await click('[data-a="map-locate"]',700); },
  "map-locate-denied": async()=>{ await ss(EE,{perm:'denied'}); await click('[role="tab"]:has-text("Map")',1500); await click('[data-a="map-locate"]',700); },
  "map-loc-initial": async()=>{ await ss(EE,{perm:'precise'}); await w(2000); await click('[role="tab"]:has-text("Map")',1500); },
  "acct-clear-row": async()=>{ await acct(); },
  "acct-clear-dialog": async()=>{ await acct(); await click('[data-a="clear-recents"]',700); },
  "acct-cleared": async()=>{ await acct(); await click('[data-a="clear-recents"]',700); await p.locator(D+'[data-dlg="1"]').first().click(); await w(300); await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); if(s) s.scrollTop=s.scrollHeight;}); },
  "acct-cancel": async()=>{ await acct(); await click('[data-a="clear-recents"]',700); await p.locator(D+'[data-dlg="0"]').first().click(); await w(300); await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); if(s) s.scrollTop=s.scrollHeight;}); },
  "acct-guest": async()=>{ await acct('new'); },
  "acct-signout": async()=>{ await acct(); await click('[data-a="sign-out"]',700); }
}; })(DEVP);

DEVR.ctr = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const go = async(sc,fn='')=>{ await ev(([sc,fn])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null; if(fn){(new Function('b','d',fn))(D().booking,D());} goLoc('travelers'); if(fn){(new Function('b','d',fn))(D().booking,D());render();}},[sc,fn]); await w(800); };
const A1 = "b.assistDone=true;b.assistFromProfile=false;b.formLoaded=true;";
const info = {};
return {
  "X611-zero": ()=>go('returning',"b.pax.adult=0;"),
  "X611-youth": ()=>go('returning',"b.pax.adult=0;b.pax.youth=1;"),
  "X611-ya-child": ()=>go('returning',"b.pax.adult=0;b.pax.ya=1;b.pax.child=1;"),
  "X611-ya": ()=>go('returning',"b.pax.adult=0;b.pax.ya=1;"),
  "X611-infant": async()=>{ await go('returning',"b.pax.adult=1;b.pax.infant=2;"); await click('#ffc-kids-h',500); },
  "X612-rpa": ()=>go('rpa',"b.pax.adult=2;"),
  "X612-child": ()=>go('guest',"b.pax.child=1;b.pax.youth=1;")
}; })(DEVP);

DEVR.cpf = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const go = async(sc,loc)=>{ await ev(([sc,loc])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc(loc);render();},[sc,loc]); await w(800); };
const prof = async(k,sc='returning')=>{ await go(sc,'profile'); await click(`[data-k="${k}"]`,900); };
const info = {};
return {
  "RL.1": async()=>{ await prof('row-disc'); await click('[data-s="rules"]',900); },
  "RL.1-open": async()=>{ await prof('row-disc'); await click('[data-s="rules"]',900); await p.locator(D+'.pane:last-child details summary').first().click(); await w(500); },
  "DS.pwd": async()=>{ await prof('row-disc'); await p.click(D+'label:has(input[name="disc"][value="pwd"])'); await w(400); },
  "DS.pwd-save": async()=>{ await prof('row-disc'); await p.click(D+'label:has(input[name="disc"][value="pwd"])'); await w(400); await click('[data-a="disc-save"]',900); },
  "DS.pwd-return": async()=>{ await prof('row-disc'); await p.click(D+'label:has(input[name="disc"][value="pwd"])'); await w(400); await click('[data-a="go-assist"]',900); await p.click(`${D}label:has(input[name$="-cat"][value="station"])`); await w(500); await click('[data-a="assist-save"]',1500); info.pwdret=await ev(()=>JSON.stringify([V().toast, sheet().stack.map(r=>r.s), D().discount])); },
  "DS.pwd-return-dis": async()=>{ await prof('row-disc'); await p.click(D+'label:has(input[name="disc"][value="pwd"])'); await w(400); await click('[data-a="go-assist"]',900); await p.click(`${D}label:has(input[name$="-cat"][value="disability"])`); await w(500); await ev(()=>{const r=sheet().stack.at(-1); Object.assign(r.u.d,{dis:['vision'],wc:'no'}); r.u.dirty=true; render();}); await w(400); await click('[data-a="assist-save"]',1500); info.pwdret2=await ev(()=>JSON.stringify([V().toast, sheet().stack.map(r=>r.s), D().discount, sheet().stack.at(-1).u.err||null])); },
  "DS.rpa-saved": async()=>{ await prof('row-disc','rpa'); },
  "PF.rpa": async()=>{ await go('rpa','profile'); },
  "PF.removed": async()=>{ await go('passrider-removed','profile'); },
  "PF.mi": async()=>{ await go('mi','profile'); },
  "ED.mi-locked": async()=>{ await go('mi','profile'); info.mirow=await ev(()=>!!document.querySelector('#device [data-k="row-mi"]')); },
  "VF.reauth": async()=>{ await go('returning','profile'); await ev(()=>{V().token='expired';}); await click('[data-k="row-email"]',900); },
  "VF.reauth-err": async()=>{ await go('returning','profile'); await ev(()=>{V().token='expired';}); await click('[data-k="row-email"]',900); await p.fill(D+'#vf-pw','wrong'); await click('[data-a="vf-reauth"]',900); await ev(()=>{V().token='valid';}); },
  "VF.same": async()=>{ await go('returning','profile'); await click('[data-k="row-email"]',900); await p.fill(D+'#vf-new','alex.rivera@example.com'); await click('[data-a="vf-newemail"]',700); },
  "VF.offline": async()=>{ await go('returning','profile'); await ev(()=>{V().net='offline';render();}); await click('[data-k="row-email"]',900); await p.fill(D+'#vf-new','new@example.com'); await click('[data-a="vf-newemail"]',900); info.vfoff=await ev(()=>JSON.stringify(nav().cover&&nav().cover.u.alert)); await ev(()=>{V().net='online';}); },
  "PF.email-done": async()=>{ await go('returning','profile'); await click('[data-k="row-email"]',900); await p.fill(D+'#vf-new','newemail@gmail.com'); await click('[data-a="vf-newemail"]',1600); await p.fill(D+'#vf-code','123456'); await click('[data-a="vf-verify"]',1800); info.emaildone=await ev(()=>JSON.stringify([V().toast,D().profile.email,(V().outbox||[]).map(e=>e.subject)])); },
  "ED.addr-intl": async()=>{ await prof('row-address','intl'); },
  "ED.addr-switch": async()=>{ await prof('row-address'); await p.selectOption(D+'#ad-country','CA'); await w(600); },
  "ED.addr-err": async()=>{ await prof('row-address'); await p.selectOption(D+'#ad-country','CA'); await w(600); await click('[data-a="edit-save"]',800); },
  "ED.addr-empty": async()=>{ await prof('row-address','new'); info.addrnew=await ev(()=>JSON.stringify(D().profile.address)); },
  "ED.phone-more": async()=>{ await prof('row-phone'); await click('[data-a="ph-more"]',700); },
  "ED.phone-intl": async()=>{ await prof('row-phone','intl'); },
  "ED.save-error": async()=>{ await prof('row-dob'); await ev(()=>{V().net='error';}); await p.fill(D+'#ed-dob','04/15/1988'); await click('[data-a="edit-save"]',1500); await ev(()=>{V().net='online';}); },
  "ED.save-offline": async()=>{ await prof('row-dob'); await ev(()=>{V().net='offline';render();}); await p.fill(D+'#ed-dob','04/15/1988'); await click('[data-a="edit-save"]',1200); await ev(()=>{V().net='online';}); },
  "PF.offline": async()=>{ await go('returning','profile'); await ev(()=>{V().net='offline';render();}); await w(500); },
  "ED.dob-saved": async()=>{ await prof('row-dob'); await p.fill(D+'#ed-dob','04/15/1988'); await click('[data-a="edit-save"]',1500); await click('[data-k="row-dob"]',900); },
  "PF.dob-saved": async()=>{ await prof('row-dob'); await p.fill(D+'#ed-dob','04/15/1988'); await click('[data-a="edit-save"]',1500); },
  "ED.emp-mismatch": async()=>{ await prof('row-employee','new'); const ins=p.locator(D+'.pane:last-child input'); await ins.nth(0).fill('999999999'); await ins.nth(1).fill('123'); await click('.pane__foot .ads-btn--block',900); },
  "ED.emp-dependent": async()=>{ await prof('row-employee','passrider-dependent'); },
  "PF.emp-added": async()=>{ await prof('row-employee','new'); const ins=p.locator(D+'.pane:last-child input'); await ins.nth(0).fill('123456789'); await ins.nth(1).fill('123'); await click('.pane__foot .ads-btn--block',1600); info.emp=await ev(()=>JSON.stringify(V().toast)); await ev(()=>{const s=[...document.querySelectorAll('#device .pane__scroll')].pop(); s.scrollTop=s.scrollHeight;}); },
  "CP.used": async()=>{ await prof('row-coupons'); await click('[data-a="cpn-past"]',600); await p.locator(D+'.cpn-acc__panel .cpl__info').first().click(); await w(900); },
  "CP.empty": async()=>{ await prof('row-coupons','new'); },
  "CP.empty-open": async()=>{ await prof('row-coupons','new'); await click('[data-a="cpn-past"]',600); },
  "CP.apply": async()=>{ await prof('row-coupons'); await click('[data-a="coupons-save"]',1200); info.cpapply=await ev(()=>JSON.stringify([V().toast, sheet()&&sheet().stack.map(r=>r.s), D().booking.codeText||null])); },
  "CP.offline": async()=>{ await go('returning','profile'); await ev(()=>{V().net='offline';render();}); await click('[data-k="row-coupons"]',900); await ev(()=>{V().net='online';}); }
}; })(DEVP);

DEVR.cpf2 = (p => {
const ev = (f,a)=>p.evaluate(f,a);
const w = ms=>p.waitForTimeout(ms);
const D = '#device ';
const click = async(s,ms=700)=>{ await p.locator(D+s).first().click(); await w(ms); };
const go = async(sc,loc)=>{ await ev(([sc,loc])=>{TB.v=1;TB.dev='iphone';TB.orient='portrait';TB.cpn='current';VS[1]=makeVS(sc);V().toast=null;goLoc(loc);render();},[sc,loc]); await w(800); };
const prof = async(k,sc='returning')=>{ await go(sc,'profile'); await click(`[data-k="${k}"]`,900); };
const off = async()=>{ await ev(()=>{V().net='offline';render();}); await w(400); };
const info = {};
return {
  "RL.offline": async()=>{ await prof('row-disc'); await off(); await click('[data-s="rules"]',900); },
  "CP.offline": async()=>{ await go('returning','profile'); await off(); await click('[data-k="row-coupons"]',900); },
  "DS.offline": async()=>{ await prof('row-disc'); await off(); await p.click(D+'label:has(input[name="disc"][value="military"])'); await w(300); await click('[data-a="disc-save"]',900); },
  "PF.5toast": async()=>{ await prof('row-disc'); await p.click(D+'label:has(input[name="disc"][value="military"])'); await w(300); await click('[data-a="disc-save"]',1400); info.t=await ev(()=>JSON.stringify(V().toast)); },
  "DS.back": async()=>{ await prof('row-disc'); await p.click(D+'label:has(input[name="disc"][value="military"])'); await w(300); await click('.pane:last-child [data-a="back"]',800); info.dlg=await ev(()=>JSON.stringify(nav().dialog&&nav().dialog.title)); },
  "ED.mi-digit": async()=>{ await prof('row-mi'); await p.locator(D+'#ed-mi').pressSequentially('7#ab'); await w(300); info.mi=await ev(()=>document.querySelector('#device #ed-mi').value); },
  "CP.noactive": async()=>{ await go('returning','profile'); await ev(()=>{D().coupons=[];render();}); await click('[data-k="row-coupons"]',900); await click('[data-a="cpn-past"]',600); },
  "ED.emp-zero": async()=>{ await prof('row-employee','passrider-nopass'); },
  "VF.cancel": async()=>{ await go('returning','profile'); await click('[data-k="row-email"]',900); await click('[data-a="cover-cancel"]',900); info.cancel=await ev(()=>JSON.stringify(V().toast)); }
}; })(DEVP);

const SET = {};
SET.helpers = p => { const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms), D = '#device ';
  const click = async (s, ms = 700) => { await p.locator(D + s).first().click(); await w(ms); };
  const ff = async (sc = 'returning', fn = '') => { await ev(([sc, fn]) => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.cpn = 'current'; VS[1] = makeVS(sc); V().toast = null; goLoc('tab:book'); A['open-booking'](); const b = D().booking; if (fn) (new Function('b', fn))(b); render(); }, [sc, fn]); await w(800); };
  const go = async (sc, loc) => { await ev(([sc, loc]) => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.cpn = 'current'; VS[1] = makeVS(sc); V().toast = null; goLoc(loc); }, [sc, loc]); await w(800); };
  const prof = async (k, sc = 'returning') => { await go(sc, 'profile'); await click(`[data-k="${k}"]`, 900); };
  return { p, ev, w, click, ff, go, prof }; };
const pick = async (h, ...labels) => { for (const t of labels) { await h.p.locator('#device .sheet-layer .pane:last-child label.ads-choice, #device label.ads-choice').filter({ hasText: t }).first().click(); await h.w(350); } };
const T1DIS = "b.assist = { cat: 'disability', dis: ['vision'], wc: false, needs: [] }; b.assistDone = true; b.assistFromProfile = false; b.ask = Object.assign(b.ask || {}, { 'adult-1': true }); b.taSeen = { 'adult-1': true };";
const trav = async (h, js) => { await h.go('returning', 'travelers'); await h.ev(js => { const b = D().booking; (new Function('b', js))(b); render(); }, js); await h.w(400); };
SET.S = {
  'TR.14': async h => { await h.go('passrider', 'travelers'); await h.ev(() => { const b = D().booking; b.prType = 'leisure'; b.prPax = { me: true, people: { jordan: 1, maya: 1 }, comp: 2 }; render(); }); await h.w(400); },
  'ED.2': async h => { await h.prof('row-mi'); await h.p.locator('#device #ed-mi').fill('J'); await h.w(200); await h.click('[data-a="edit-save"]', 900); },
  'ED.3': async h => { await h.prof('row-dob'); await h.ev(() => { const r = sheet().stack.at(-1); r.u.d = { dob: '' }; render(); }); await h.w(300); },
  'ED.4': async h => { await h.prof('row-dob'); await h.ev(() => { const r = sheet().stack.at(-1); r.u.d = { dob: '04/15/1988' }; render(); }); await h.w(300); },
  'ED.5': async h => { await h.prof('row-dob'); await h.ev(() => { const r = sheet().stack.at(-1); r.u.d = { dob: '02/30/1990' }; render(); }); await h.click('[data-a="edit-save"]', 900); },
  'ED.8': async h => { await h.prof('row-phone'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { region: 'us', mobile: '2155550147', home: '', business: '', ext: '' }); r.u.more = false; render(); }); await h.w(300); },
  'ED.9': async h => { await SET.S['ED.8'](h); await h.click('[data-a="ph-more"]', 600); },
  'ED.10': async h => { await h.prof('row-phone'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { region: 'intl', cc: (DIAL.find(z => z[2] === '+44') || DIAL[0])[0], intl: '20 7946 0123', home: '', business: '', ext: '' }); r.u.more = false; render(); }); await h.w(300); },
  'ED.11': async h => { await h.prof('row-phone'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { region: 'us', mobile: '215', home: '', business: '', ext: '' }); r.u.more = false; render(); }); await h.click('[data-a="edit-save"]', 900); },
  'ED.12': async h => { await h.prof('row-address'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { country: 'US', street: '1500 Market Street', apt: 'Apt 4B', city: 'Philadelphia', state: 'PA', zip: '19102' }); render(); }); await h.w(300); },
  'ED.14': async h => { await h.prof('row-address'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { country: 'GB', street: '221 Baker Street', apt: 'Flat B', city: 'London', state: '', zip: 'NW1 6XE' }); render(); }); await h.w(300); },
  'ED.16': async h => { await h.go('returning', 'profile'); await h.ev(() => { Object.assign(D().profile.address || (D().profile.address = {}), { country: 'US', street: '1500 Market Street', apt: 'Apt 4B', city: 'Philadelphia', state: 'PA', zip: '19102' }); render(); }); await h.click('[data-k="row-address"]', 900); await h.click('.pane:last-child .pane__foot .ads-btn--secondary', 900); },
  'ED.17': async h => { await h.prof('row-employee'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { rel: 'employee', pass: '', index: '' }); render(); }); await h.w(300); },
  'ED.19': async h => { await h.prof('row-employee'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { rel: 'employee', pass: '12345', index: '1' }); render(); }); await h.click('[data-a="edit-save"]', 1200); },
  'ED.18': async h => { await h.prof('row-employee', 'passrider'); },
  'DS.3': async h => { await h.prof('row-disc'); await h.p.locator('#device label:has(input[value="rpa"])').last().click(); await h.w(400); await h.p.locator('#device .pane:last-child input:not([type="radio"]):not([type="checkbox"])').last().fill('123'); await h.click('.pane:last-child .pane__foot .ads-btn--block', 900); },
  'AP.2': async h => { await SET.S['AP.1'](h); await h.click('[data-a="apc-pick"]', 500); },
  'AP.3': async h => { await SET.S['AP.1'](h); await h.p.locator('#device #apc-in').fill('AB1'); await h.click('[data-a="apc-save"]', 900); },
  'CP.2': async h => { await h.prof('row-coupons'); await h.click('[data-a="cpn-past"]', 500); await h.ev(() => { document.querySelectorAll('#device .pane__scroll').forEach(e => e.scrollTop = 0); }); },
  'CP.3': async h => { await h.prof('row-coupons'); await h.click('.cpl__info', 900); },
  'CP.4': async h => { await h.prof('row-coupons'); await h.click('[data-a="cpn-past"]', 500); await h.click('#cpn-past-panel .cpl__info', 900); await h.ev(() => { V().sheet && 0; }); },
  'CP.5': async h => { await h.ff('returning', "b.from=null;b.to=null;"); await h.ev(() => { D().coupons = []; render(); }); await h.click('#ff-coderow', 900); },
  'PA.3': async h => { await SET.S['PA.2'](h); await h.click('[data-topic="service-animals"]', 900); },
  'PA.4': async h => { await h.prof('row-assist'); await pick(h, 'I do not have a disability'); },
  'PA.6': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().assist = { cat: 'disability', dis: ['mobility'], wc: false, needs: [], dev: '', sa: '' }; render(); }); await h.click('[data-k="row-assist"]', 900); await pick(h, 'Accessible seat'); await h.click('[data-a="assist-save"]', 1200); },
  'PA.7': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().assist = { cat: 'disability', dis: ['mobility'], wc: false, needs: [], dev: '', sa: '' }; render(); }); await h.click('[data-k="row-assist"]', 900); await pick(h, /^Yes/); await h.w(700); },
  'PA.8': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().assist = { cat: 'disability', dis: ['mobility'], wc: false, needs: [], dev: '', sa: '' }; render(); }); await h.click('[data-k="row-assist"]', 900); await pick(h, 'Accessible seat', /^Yes/); await h.w(600); await pick(h, 'scooter'); },
  'PA.9': async h => { await SET.S['PA.6'](h); await pick(h, 'my own collapsible'); await h.click('[data-a="mob-next"]', 900); },
  'PA.10': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().assist = { cat: 'disability', dis: ['vision'], wc: null, needs: [], dev: '', sa: '' }; render(); }); await h.click('[data-k="row-assist"]', 900); await pick(h, 'Service animal'); await h.w(600); },
  'PF.5': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().discount = { type: 'rpa', rpa: '4815162' }; D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: [], dev: 'manual', sa: 'no' }; render(); }); await h.w(300); },
  'PF.7': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().discount = { type: 'pwd', rpa: '' }; D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: [], dev: 'manual', sa: 'no' }; render(); }); await h.w(300); },
  'PF.8': async h => { await h.go('mi', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().discount = { type: 'pwd', rpa: '' }; D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: [], dev: 'manual', sa: 'no' }; render(); }); await h.w(300); },
  'AS.2': async h => { await SET.S['AS.1'](h); await pick(h, 'I have a disability', 'Blind/vision loss', 'Deaf/hearing loss', 'Reduced mobility', /^Yes/, 'Accessible seat', 'Station assistance'); },
  'AS.3': async h => { await SET.S['AS.1'](h); await pick(h, 'I have a disability', 'Reduced mobility'); },
  'AS.4': async h => { await h.go('returning', 'travelers'); await h.ev(() => { D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: ['seat'], dev: 'power', sa: 'no' }; render(); }); await h.click('#ask-adult-1', 900); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { cat: 'disability', dis: ['mobility'], wc: 'yes', needs: ['seat'], dev: 'power', sa: 'no' }); render(); }); await h.w(300); },
  'AS.5': async h => { await SET.S['AS.3'](h); await pick(h, 'Accessible seat', 'Large service animal', /^Yes/); await h.w(500); },
  'AS.6': async h => { await SET.S['AS.1'](h); await pick(h, 'I have a disability', 'Blind/vision loss', 'Station assistance'); await h.click('[data-topic="accessible-seats"]', 900); },
  'AS.7': async h => { await SET.S['AS.1'](h); await pick(h, 'I have a disability'); await h.click('.pane:last-child .pane__foot .ads-btn--block', 900); },
  'AS.8': async h => { await SET.S['AS.1'](h); await pick(h, 'I do not have a disability'); },
  'AS.10': async h => { await trav(h, "b.pax.adult = 2;" + T1DIS); await h.click('#ask-adult-2', 900); await pick(h, 'I am a personal companion'); },
  'AS.13': async h => { await SET.S['AS.1'](h); await pick(h, 'I have a disability', 'Blind/vision loss', 'I do not have a disability'); },
  'AS.15': async h => { await trav(h, "b.disc = 'military';"); await h.click('#ask-adult-1', 900); await pick(h, 'I have a disability', 'Blind/vision loss', 'Accessible seat'); await h.click('.pane:last-child .pane__foot .ads-btn--block', 1200); },
  'AS.16': async h => { await trav(h, "b.pax.adult = 3;" + T1DIS + "b.ta = { 'adult-2': { m: { cat: 'companion', dis: [], wc: null, needs: [] }, done: true } }; b.ask['adult-2'] = true; b.taSeen['adult-2'] = true;"); await h.click('#ask-adult-3', 900); },
  'AS.17': async h => { await SET.S['AS.3'](h); await pick(h, /^Yes/); await h.click('.pane:last-child .pane__foot .ads-btn--block', 1200); },
  'AS.22': async h => { await SET.S['AS.1'](h); await pick(h, 'I have a disability', 'Blind/vision loss', 'Large service animal'); await h.click('.pane:last-child .pane__foot .ads-btn--block', 1200); },

  'FF.14': h => h.ff('passrider-nopass', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';"),
  'FF.15': h => h.ff('passrider', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';b.prType='leisure';b.prPax={me:true,people:{jordan:1,maya:1},comp:0};"),
  'FF.16': h => h.ff('passrider', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';b.prType='business';"),
  'FF.18': h => h.ff('passrider', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';b.prType='leisure';b.prPax={me:true,people:{},comp:0};b.assist={cat:'disability',dis:['hearing'],wc:null,needs:['station']};b.assistDone=true;b.assistFromProfile=false;b.ask={'pr-you':true};b.taSeen={'pr-you':true};"),
  'FF.19': h => h.ff('passrider', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';setIntent(b,'personal');"),
  'FF.20': h => h.ff('passrider', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';setIntent(b,'personal');b.pay='points';"),
  'FF.23': async h => { await h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';"); await h.click('[data-a="find-trains"]', 900); },
  'FF.24': async h => { await h.ff('returning', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';b.codeText='EXP1';"); await h.click('[data-a="find-trains"]', 2500); },
  'FF.25': async h => { await h.ff('returning', "b.from='NYP';b.to='BOS';b.dep='2026-10-28';b.ret=null;b.trip='ow';b.codeText='DATE';"); await h.click('[data-a="find-trains"]', 2500); },
  'FF.26': async h => { await h.ff('triplink', "b.dep='2026-10-28';b.ret=null;b.trip='ow';setIntent(b,'corporate');b.from='LOR';b.to='SFA';"); await h.click('[data-a="find-trains"]', 1500); },
  'FF.27': async h => { await h.ff('passrider-minor', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';"); await h.click('[data-a="find-trains"]', 1200); },
  'FF.2': h => h.ff('returning', "b.from='NYP';b.to='WAS';b.dep='2026-11-05';b.ret=null;b.trip='ow';"),
  'FF.4': h => h.ff('returning', "b.from=null;b.to=null;b.dep='2026-11-05';b.ret='2026-11-10';b.trip='rt';"),
  'FF.5': h => h.ff('returning', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';"),
  'FF.6': h => h.ff('returning', "b.from=null;b.to=null;b.dep='2026-11-05';b.ret='2026-11-05';b.trip='rt';b.pax.adult=1;b.pax.senior=1;b.pax.child=1;b.disc='military';"),
  'FF.7': h => h.ff('assist-invalid', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';"),
  'FF.8': h => h.ff('assist', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';"),
  'FF.9': h => h.ff('returning', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';b.codeText='HALF';"),
  'FF.10': h => h.ff('returning', "b.from='NYP';b.to='WAS';b.dep='2026-10-28';b.ret=null;b.trip='ow';b.pay='points';"),
  'FF.11': h => h.ff('guest', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';b.pay='points';"),
  'FF.12': h => h.ff('triplink', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';setIntent(b,'corporate');"),
  'FF.13': h => h.ff('triplink', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';setIntent(b,'corporate');setIntent(b,'personal');"),
  'FF.17': h => h.ff('passrider', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';b.prOn=true;b.prType='business';b.notice='Auto Train isn’t available for Pass Rider Business travel, so Lorton and Sanford were cleared. Choose your stations, choose Leisure, or contact an Amtrak agent.';"),
  'ST.6': async h => { await h.ff('returning', "b.from='NYP';b.to=null;"); await h.click('#ff-to', 900); await h.ev(() => { D().fav = ['NYP', 'WAS']; D().rec = D().rec.filter(x => x.c !== 'WAS'); toast('Washington saved'); }); await h.w(300); },
  'ST.7': async h => { await h.ff('returning', "b.from=null;b.to=null;"); await h.click('#ff-from', 900); await h.ev(() => { D().fav = []; D().rec = [{ c: 'NYP', d: 0 }, { c: 'WAS', d: 2 }, { c: 'PHL', d: 5 }]; toast('New York removed from Saved and returned to recents.', 'info'); }); await h.w(300); },
  'ST.19': async h => { await h.ff('returning', "b.from='NYP';b.to=null;"); await h.ev(() => { loc().perm = 'denied'; V().locAlertOff = false; }); await h.click('#ff-to', 900); },
  'ST.20': async h => { await h.ff('returning', "b.from='NYP';b.to=null;"); await h.click('#ff-to', 900); await h.ev(() => { const r = sheet().stack.at(-1); r.u.near = Object.assign(r.u.near || {}, { st: 'unavailable' }); render(); }); await h.w(300); },
  'ST.21': async h => { await h.ff('returning', "b.from='NYP';b.to=null;"); await h.click('#ff-to', 900); await h.ev(() => { const r = sheet().stack.at(-1); r.u.near = Object.assign(r.u.near || {}, { st: 'none' }); render(); }); await h.w(300); },
  'TR.24': async h => { await h.go('returning', 'travelers'); await h.ev(() => { D().booking.pax.adult = 8; render(); }); await h.w(300); },
  'TR.28': async h => { await h.go('returning', 'travelers'); await h.ev(() => { toast('You’re offline. Connect to the internet to continue.', 'error'); }); await h.w(300); },
  'TR.29': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const r = sheet().stack.at(-1); r.u.busyWhat = 'assist'; r.u.alert = { kind: 'timeout', what: 'save' }; render(); }); await h.w(300); },
  'AS.14': async h => { await h.go('returning', 'travelers'); await h.click('#ask-adult-1', 900); await h.ev(() => { const r = sheet().stack.at(-1); r.u.d = Object.assign(r.u.d || {}, { cat: 'station' }); r.u.assistNote = 'Disabilities and the wheelchair answer were removed: they only apply to “I have a disability”.'; r.u.assistNoteQuiet = false; render(); }); await h.w(300); },
  'PF.3': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().profile.dob = '04/15/1988'; D().discount = { type: 'rpa', rpa: '4815162' }; D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: [], dev: 'manual', sa: 'no' }; toast('Profile has been updated'); }); await h.w(300); },
  'PF.4': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().discount = { type: 'rpa', rpa: '4815162' }; D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: [], dev: 'manual', sa: 'no' }; toast('Profile has been updated'); }); await h.w(300); },
  'PF.6': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().discount = { type: 'military', rpa: '' }; toast('Discount preference saved'); }); await h.w(300); },
  'PF.9': async h => { await h.go('mi', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().discount = { type: 'pwd', rpa: '' }; D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: [], dev: 'manual', sa: 'no' }; toast('Your assistance is saved. Your discount is Traveler with disability, replacing Military.'); }); await h.w(300); },
  'PF.10': async h => { await h.go('mi', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().assist = Object.assign(blankAssist(), { cat: 'station' }); toast('Your assistance is saved to your profile.'); }); await h.w(300); },
  'PF.11': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().profile.dob = '04/18/1988'; D().discount = { type: 'rpa', rpa: '4815162' }; V().net = 'offline'; render(); }); await h.w(300); },
  'ED.13': async h => { await h.prof('row-address'); await h.ev(() => { const r = sheet().stack.at(-1); const x = r.u.d; r.u.undo = { country: x.country, street: x.street, apt: x.apt, city: x.city, state: x.state, zip: x.zip }; Object.assign(x, { country: 'CA', street: '', apt: '', city: '', state: '', zip: '' }); render(); }); await h.w(300); },
  'ED.15': async h => { await SET.S['ED.13'](h); await h.click('[data-a="edit-save"]', 1200); },
  'ED.20': async h => { await h.prof('row-employee'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { rel: 'employee', pass: '999999999', index: '123' }); render(); }); await h.click('[data-a="edit-save"]', 1500); },
  'DS.4': async h => { await h.prof('row-disc'); await h.p.locator('#device label:has(input[value="military"])').last().click(); await h.ev(() => { V().net = 'offline'; render(); }); await h.w(300); },
  'RL.1': async h => { await h.prof('row-disc'); await h.click('[data-topic="rules"]', 900); },
  'RL.2': async h => { await h.prof('row-disc'); await h.click('[data-topic="rules"]', 900); await h.ev(() => { document.querySelector('#device .info-layer details').open = true; }); await h.w(300); },
  'PA.2': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: [], dev: '', sa: '' }; render(); }); await h.click('[data-k="row-assist"]', 900); },
  'RL.3': async h => { await h.prof('row-disc'); await h.click('[data-topic="rules"]', 900); await h.ev(() => { V().net = 'offline'; render(); }); await h.w(300); await h.ev(() => { document.querySelector('#device .info-layer details').open = true; }); await h.w(300); },
  'PA.5': async h => { await h.prof('row-assist', 'assist'); await h.ev(() => { const r = sheet().stack.at(-1); r.u.alert = { kind: 'error', what: 'save your changes' }; render(); }); await h.w(300); },
  'FF.21': h => h.ff('returning', "b.from='LOR';b.to='SFA';b.dep='2026-10-28';b.ret=null;b.trip='ow';b.notice='Lorton is an Auto Train station. Auto Train only runs between Lorton, VA and Sanford, FL, so Sanford was added as your arrival station.';"),
  'FF.22': async h => { await h.ff('returning', "b.from='NYP';b.to='WAS';b.dep='2026-11-05';b.ret=null;b.trip='ow';"); await h.ev(() => toast('Nothing was sent. Your entries are kept.', 'warning')); await h.w(300); },
  'PF.2': async h => { await h.go('returning', 'profile'); await h.ev(() => { D().profile.mi = 'J'; toast('Profile has been updated'); }); await h.w(300); },
  'ST.9': async h => { await h.ff('returning', "b.from=null;b.to=null;"); await h.click('#ff-from', 900); await h.ev(() => { D().rec = []; toast('Recent stations cleared'); }); await h.w(300); },
  'ED.7': async h => { await h.prof('row-dob'); await h.ev(() => { const r = sheet().stack.at(-1); r.u.d = { dob: '04/15/1988' }; V().net = 'offline'; render(); }); await h.w(300); },
  'ED.6': async h => { await h.prof('row-dob'); await h.ev(() => { const r = sheet().stack.at(-1); r.u.d = { dob: '04/15/1988' }; r.u.alert = { kind: 'error', what: 'save your changes' }; render(); }); await h.w(300); },
  'DS.2': async h => { await h.prof('row-disc'); await h.p.locator('#device label:has(input[value="pwd"])').last().click(); await h.w(500); },
  'FF.3': h => h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret='2026-10-28';b.trip='rt';"),
  'ST.2': async h => { await SET.S['ST.1'](h); await h.p.locator('#device #ss-q').fill('Lorton'); await h.w(900); await h.ev(() => { kbSet(sheet().stack.at(-1), false); document.activeElement && document.activeElement.blur(); }); await h.w(600); },
  'ST.3': async h => { await SET.S['ST.1'](h); await h.p.locator('#device #ss-q').fill('02115'); await h.w(1500); await h.click('[data-a="ss-place"]', 1200); await h.ev(() => { kbSet(sheet().stack.at(-1), false); document.activeElement && document.activeElement.blur(); }); await h.w(600); },
  'ST.4': async h => { await SET.S['ST.1'](h); await h.click('[data-a="ss-full"]', 900); },
  'ST.5': async h => { await SET.S['ST.1'](h); await h.p.locator('#device .ads-stationrow:has([data-code="WAS"]) .ss-details').first().click(); await h.w(900); },
  'ST.8': async h => { await SET.S['ST.1'](h); await h.click('[data-a="clear-recents"]', 900); },
  'ST.10': async h => { await SET.S['ST.1'](h); await h.click('#ss-tab-map', 1500); },
  'ST.11': async h => { await SET.S['ST.10'](h); await h.ev(() => { const r = sheet().stack.at(-1); r.u.mapSel = 'RKV'; D().fav = ['NYP', 'RKV']; render(); }); await h.w(900); },
  'ST.12': async h => { await SET.S['ST.10'](h); await h.ev(() => { const r = sheet().stack.at(-1); r.u.mapSel = null; r.u.mapGroup = ['ELT', 'MJY']; render(); }); await h.w(900); },
  'ST.13': async h => { await SET.S['ST.11'](h); },
  'ST.15': async h => { await h.ff('returning', "b.from='NYP';b.to=null;"); await h.ev(() => { loc().perm = 'precise'; }); await h.click('#ff-to', 1500); },
  'ST.17': async h => { await h.ff('returning', "b.from='NYP';b.to=null;"); await h.click('#ff-to', 900); await h.click('[data-a="choose-station"][data-code="NYP"]', 900); },
  'ST.18': async h => { await SET.S['ST.1'](h); await h.p.locator('#device #ss-q').fill('Zzzz'); await h.w(900); await h.ev(() => { kbSet(sheet().stack.at(-1), false); document.activeElement && document.activeElement.blur(); }); await h.w(600); },
  'ST.1': async h => { await h.ff('returning', "b.from=null;b.to=null;"); await h.click('#ff-from', 900); },
  'DT.1': async h => { await h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';"); await h.click('#ff-dep', 900); },
  'DT.2': async h => { await h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret='2026-10-28';b.trip='rt';"); await h.click('#ff-dep', 900); },
  'DT.3': async h => { await h.ff('returning', "b.from=null;b.to=null;b.dep='2026-11-02';b.ret='2026-11-06';b.trip='rt';"); await h.click('#ff-ret', 900); },
  'DT.4': async h => { await h.ff('returning', "b.from=null;b.to=null;b.dep='2026-11-02';b.ret='2026-11-06';b.trip='rt';"); await h.click('#ff-dep', 900); },
  'DT.5': async h => { await h.ff('returning', "b.from=null;b.to=null;b.dep='2026-11-10';b.ret='2026-11-10';b.trip='rt';"); await h.click('#ff-ret', 900); },
  'TR.2': async h => { await h.go('returning', 'travelers'); await h.ev(() => { D().booking.pax.senior = 1; render(); }); await h.click('[data-a="kids-toggle"]', 700); },
  'TR.3': async h => { await SET.S['TR.2'](h); await h.click('[data-a="youth-alone"]', 900); },
  'TR.4': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const b = D().booking; b.pax.senior = 1; b.disc = 'military'; render(); }); await h.w(400); },
  'TR.5': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const b = D().booking; b.pax.adult = 2; b.disc = 'rpa'; render(); }); await h.w(400); },
  'TR.6': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const b = D().booking; b.pax.adult = 2; b.assist = { cat: 'disability', dis: ['vision'], wc: false, needs: [] }; b.assistDone = true; b.assistFromProfile = false; b.ta = { 'adult-2': { m: { cat: 'companion', dis: [], wc: null, needs: [] }, done: true } }; b.ask = { 'adult-1': true, 'adult-2': true }; b.taSeen = { 'adult-1': true, 'adult-2': true }; render(); }); await h.w(400); },
  'TR.7': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const b = D().booking; b.assist = { cat: 'disability', dis: ['vision'], wc: false, needs: [] }; b.assistDone = true; b.assistFromProfile = false; b.ask = { 'adult-1': true }; b.taSeen = { 'adult-1': true }; render(); }); await h.w(400); },
  'TR.8': async h => { await h.go('assist', 'travelers'); },
  'TR.9': h => h.go('assist', 'travelers'),
  'TR.10': h => SET.S['TR.6'](h),
  'TR.11': async h => { await h.go('triplink', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); setIntent(b, 'corporate'); render(); }); await h.w(400); },
  'TR.12': async h => { await h.go('passrider', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.prType = 'leisure'; b.prSeen = true; render(); }); await h.w(400); },
  'TR.13': async h => { await h.go('passrider-nopass', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.prSeen = true; render(); }); await h.w(400); },
  'TR.15': async h => { await h.go('passrider', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.prType = 'leisure'; b.prPax = { me: false, people: { sam: 1 }, comp: 0 }; render(); }); await h.w(400); },
  'TR.16': async h => { await h.go('passrider-spouse', 'travelers'); await h.ev(() => { const b = D().booking, d = D();  render(); }); await h.w(400); },
  'TR.17': async h => { await h.go('passrider-minor', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.prPax = { me: true, people: { alex: 1 }, comp: 0 }; render(); }); await h.w(400); },
  'TR.18': async h => { await h.go('passrider', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.prType = 'leisure'; b.prPax = { me: false, people: {}, comp: 1 }; render(); }); await h.w(400); },
  'TR.19': async h => { await h.go('passrider-retiree', 'travelers'); await h.ev(() => { const b = D().booking, d = D();  render(); }); await h.w(400); },
  'TR.20': async h => { await h.go('passrider', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.prType = 'business'; b.assist = { cat: 'disability', dis: ['hearing'], wc: null, needs: ['station'] }; b.assistDone = true; b.assistFromProfile = false; b.ask = { 'pr-you': true }; b.taSeen = { 'pr-you': true }; render(); }); await h.w(400); },
  'TR.21': async h => { await h.go('passrider', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.prType = 'leisure'; const r = sheet().stack.at(-1); r.u.busyWhat = 'assist'; r.u.busyKey = 'pr-you'; render(); }); await h.w(400); },
  'TR.22': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.pax.adult = 0; render(); }); await h.w(400); },
  'TR.23': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.pax.adult = 0; b.pax.child = 1; sheet().stack.at(-1).u.kids = true; render(); }); await h.w(400); },
  'TR.26': async h => { await h.go('passrider-minor', 'travelers'); await h.ev(() => { const b = D().booking, d = D();  render(); }); await h.w(400); },
  'TR.27': async h => { await h.go('returning', 'travelers'); await h.ev(() => { const b = D().booking, d = D(); b.pax.adult = 2; render(); }); await h.w(400); },
  'TR.1': h => h.go('returning', 'travelers'),
  'AS.1': async h => { await h.go('returning', 'travelers'); await h.click('#ask-adult-1', 900); },
  'AP.1': async h => { await h.ff('returning', "b.from=null;b.to=null;"); await h.click('#ff-coderow', 900); },
  'PF.1': h => h.go('returning', 'profile'),
  'ED.1': h => h.prof('row-mi'),
  'PA.1': h => h.prof('row-assist'),
  'CP.1': h => h.prof('row-coupons'),
  'DS.1': h => h.prof('row-disc'),
  'FF.1': h => h.ff('returning', "b.from=null;b.to=null;b.dep='2026-10-28';b.ret=null;b.trip='ow';"),
};

DEVR.set = (h => { const o = {}; for (const k in SET.S) o[k] = () => SET.S[k](h); return o; })(SET.helpers(DEVP));
// Steps for states captured outside the main scripts (hand-ported from the review's one-off captures)
DEVR.x = ((p, h) => {
  const D = '#device ';
  const cat = async v => { await p.click(`${D}label:has(input[name$="-cat"][value="${v}"])`); await h.w(500); };
  const lab = async t => { await p.locator(D + '.pane:last-child label.ads-choice').filter({ hasText: t }).first().click(); await h.w(600); };
  const profA = async fn => { await h.go('returning', 'profile'); if (fn) { await h.ev(fn => { (new Function('d', fn))(D()); render(); }, fn); await h.w(300); } await h.click('[data-k="row-assist"]', 900); };
  const vstart = async tok => { await h.go('returning', 'profile'); if (tok) await h.ev(() => { V().token = 'expired'; }); await h.click('[data-k="row-email"]', 1200); };
  const sa = async () => { await profA(); await cat('disability'); await lab('Reduced mobility'); await p.locator(D + '.pane:last-child .wcq label:has-text("Yes")').first().click(); await h.w(900); await lab('I travel with a manual wheelchair'); await h.click('[data-a="mob-next"]', 900); await lab(/^Service animal/); };
  const saDone = async () => { await sa(); await h.click('[data-a="mob-next"]', 700); await p.fill(D + '#mobq-satask', 'Guiding'); await h.w(200); await lab('Medium'); await h.click('[data-a="mob-next"]', 900); };
  const mail = st => h.ev(st => { const d = document.querySelector('#mailPreview'); if (d && d.open) d.close(); openEmail(Object.assign({ kind: 'password-reset', status: st }, EMAILS['password-reset']())); }, st);
  return {
    'pr-family': async () => { await h.ff('passrider', "b.from=null;b.to=null;"); await h.click('#ff-trav', 900); await h.click('#prr-jordan', 400); await h.click('#prr-maya', 400); await h.click('[data-a="pick-travelers-done"]', 900); },
    'pr-minor': async () => { await h.ff('passrider-minor', "b.from='NYP';b.to='WAS';"); await h.click('[data-a="find-trains"]', 900); },
    'ff-prefill': async () => { await h.ff('returning', ''); },
    'CP.terms': async () => { await h.prof('row-coupons'); await h.click('.cpl__info', 900); await h.click('[data-topic="coupon-terms"]', 900); },
    'MAIL.password-reset': () => mail('design'),
    'MAIL.password-reset-failed': () => mail('failed'),
    'P-dis-animal': sa,
    'P-sa-err': async () => { await sa(); await h.click('[data-a="mob-next"]', 700); },
    'P-info': async () => { await saDone(); await h.click('.pane:last-child [data-topic="service-animals"]', 800); },
    'P-save-error': async () => { await saDone(); await h.ev(() => { V().net = 'error'; }); await h.click('.pane__foot [data-a="assist-save"]', 1500); await h.ev(() => { const s = [...document.querySelectorAll('#device .pane__scroll')].pop(); s.scrollTop = 0; }); },
    'P-large-err': async () => { await profA("d.assist={cat:'disability',dis:['vision'],wc:null,needs:[],dev:'',sa:''};"); await lab('Large service animal'); await h.w(400); await h.click('[data-a="mob-next"]', 700); },
    'pr-rt-3comp': async () => { await h.go('passrider', 'travelers'); await h.ev(() => { const b = D().booking; b.trip = 'rt'; b.prType = 'leisure'; b.prPax = { me: true, people: {}, comp: 3 }; render(); }); await h.w(400); },
    'VF.reauth': async () => { await vstart(true); },
    'VF.reauth-format': async () => { await vstart(true); await h.ev(() => { const c = nav().cover; c.u.d.email = 'bad@'; c.u.d.password = 'short'; render(); }); await h.click('[data-a="vf-reauth"]', 900); },
    'VF.reauth-other': async () => { await vstart(true); await h.ev(() => { const c = nav().cover; c.u.d.email = 'someone.else@example.com'; c.u.d.password = 'longpassword'; render(); }); await h.click('[data-a="vf-reauth"]', 1500); },
    'VF.offline': async () => { await vstart(false); await p.fill(D + '#vf-new', 'new.address@example.com'); await h.w(200); await h.ev(() => { V().net = 'offline'; }); await h.click('[data-a="vf-newemail"]', 1500); },
    'ED.addr-badintl': async () => { await h.prof('row-address'); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.d, { country: 'GB', street: '221 Baker Street', apt: 'B', city: 'London', state: '', zip: '12345' }); render(); }); await h.w(300); await h.click('.pane:last-child [data-a="edit-save"]', 900); },
    'map-autoout': async () => { await SET.S['ST.10'](h); await h.ev(() => { const r = sheet().stack.at(-1); Object.assign(r.u.map, { lat: 39.5, lon: -116.5, z: 9 }); render(); }); await h.w(500); await h.ev(() => { mapPanBy(10, 0, 'drag'); }); await h.w(700); },
    'ST.7': async () => { await DEVR.st['ST.1'](); await h.click('.pane__foot .ads-btn', 900); await h.ev(() => { document.activeElement && document.activeElement.blur(); document.querySelectorAll('#device *').forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); }); },
  };
})(DEVP, SET.helpers(DEVP));
