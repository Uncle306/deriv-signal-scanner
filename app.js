(() => {
"use strict";
const ENDPOINT="wss://api.derivws.com/trading/v1/options/ws/public";
const $=id=>document.getElementById(id), names={frxEURUSD:"EUR/USD",frxGBPUSD:"GBP/USD",frxUSDJPY:"USD/JPY",frxAUDUSD:"AUD/USD",frxUSDCAD:"USD/CAD",frxUSDCHF:"USD/CHF",frxNZDUSD:"NZD/USD",frxEURJPY:"EUR/JPY",frxGBPJPY:"GBP/JPY"};
let ws=null,active=false,req=10,candleMap={};
const timeframe=()=>Number($("timeframe").value);
function status(s,color="var(--amber)"){$("connection").style.color=color;$("connection").innerHTML=`<span class="dot"></span><span>${s}</span>`;}
function toast(s){const t=$("toast");t.textContent=s;t.style.display="block";setTimeout(()=>t.style.display="none",2500);}
function selected(){return [...$("symbols").selectedOptions].map(o=>o.value);}
function send(obj){if(ws&&ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({...obj,req_id:++req}));}
function start(){if(active)return;const syms=selected();if(!syms.length){toast("Select at least one market.");return;}
active=true;$("connectBtn").disabled=true;$("stopBtn").disabled=false;status("Connecting to Deriv…");
try{ws=new WebSocket(ENDPOINT);}catch(e){stop();status("Connection failed","var(--red)");return;}
ws.onopen=()=>{status("Connected · loading candles","var(--green)");syms.forEach(sym=>{candleMap[sym]=[];send({ticks_history:sym,count:300,end:"latest",style:"candles",granularity:timeframe()});send({ticks:sym,subscribe:1});});};
ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return;}if(m.error){console.warn(m.error);return;}
if(m.msg_type==="history"&&m.echo_req?.ticks_history){const sym=m.echo_req.ticks_history;if(m.candles?.length){candleMap[sym]=m.candles.map(c=>({epoch:+c.epoch,open:+c.open,high:+c.high,low:+c.low,close:+c.close}));render();}}
if(m.msg_type==="tick"&&m.tick){const sym=m.tick.symbol,arr=candleMap[sym];if(!arr?.length)return;const t=+m.tick.epoch,px=+m.tick.quote,period=timeframe(),bucket=Math.floor(t/period)*period;let last=arr[arr.length-1];
if(bucket>last.epoch){arr.push({epoch:bucket,open:last.close,high:px,low:px,close:px});if(arr.length>350)arr.shift();}else if(bucket===last.epoch){last.high=Math.max(last.high,px);last.low=Math.min(last.low,px);last.close=px;}render();}};
ws.onerror=()=>status("Connection error","var(--red)");
ws.onclose=()=>{if(active){active=false;$("connectBtn").disabled=false;$("stopBtn").disabled=true;status("Disconnected","var(--red)");}};}
function stop(){active=false;if(ws){try{ws.close();}catch{}}ws=null;$("connectBtn").disabled=false;$("stopBtn").disabled=true;status("Stopped","var(--muted)");}
function ema(v,p){const k=2/(p+1),o=[];let e=v.slice(0,p).reduce((a,b)=>a+b,0)/p;o[p-1]=e;for(let i=p;i<v.length;i++){e=v[i]*k+e*(1-k);o[i]=e;}return o;}
function rsi(v,p=14){if(v.length<=p)return null;let g=0,l=0;for(let i=v.length-p;i<v.length;i++){const d=v[i]-v[i-1];if(d>0)g+=d;else l-=d;}return l===0?100:100-100/(1+g/l);}
function calc(sym){const a=candleMap[sym]||[];if(a.length<35)return null;const c=a.map(x=>x.close),h=a.map(x=>x.high),l=a.map(x=>x.low),e9=ema(c,9),e21=ema(c,21),e12=ema(c,12),e26=ema(c,26),mac=e12.map((v,i)=>v-e26[i]),sig=ema(mac.slice(25),9),ms=sig.at(-1),cm=mac.at(-1),pm=mac.at(-2),rv=rsi(c),last=a.at(-1),prev=a.at(-2);
const tr=[];for(let i=1;i<a.length;i++)tr.push(Math.max(h[i]-l[i],Math.abs(h[i]-c[i-1]),Math.abs(l[i]-c[i-1])));const atr=tr.slice(-14).reduce((x,y)=>x+y,0)/Math.min(14,tr.length),ph=Math.max(...h.slice(-21,-1)),pl=Math.min(...l.slice(-21,-1));
let buy=0,sell=0,wb=[],wsr=[];if(e9.at(-1)>e21.at(-1)){buy++;wb.push("EMA trend");}else if(e9.at(-1)<e21.at(-1)){sell++;wsr.push("EMA trend");}
if(rv>=52&&rv<=70){buy++;wb.push("RSI momentum");}else if(rv<=48&&rv>=30){sell++;wsr.push("RSI momentum");}
if(cm>ms&&cm>pm){buy++;wb.push("MACD momentum");}else if(cm<ms&&cm<pm){sell++;wsr.push("MACD momentum");}
if(last.close>ph){buy++;wb.push("Swing breakout");}else if(last.close<pl){sell++;wsr.push("Swing breakdown");}
if(last.close>last.open&&prev.close>prev.open){buy++;wb.push("Candle confirmation");}else if(last.close<last.open&&prev.close<prev.open){sell++;wsr.push("Candle confirmation");}
if(last.close>e21.at(-1)&&last.close>c.at(-4)){buy++;wb.push("Price structure");}else if(last.close<e21.at(-1)&&last.close<c.at(-4)){sell++;wsr.push("Price structure");}
const threshold=Number($("threshold").value);let direction="WAIT",score=Math.max(buy,sell),reasons=[];if(buy>=threshold&&buy>sell){direction="BUY";reasons=wb;}else if(sell>=threshold&&sell>buy){direction="SELL";reasons=wsr;}
return{sym,price:last.close,direction,score,rsi:rv,atr,sl:direction==="BUY"?last.close-1.5*atr:direction==="SELL"?last.close+1.5*atr:null,tp:direction==="BUY"?last.close+2.25*atr:direction==="SELL"?last.close-2.25*atr:null,reasons,epoch:last.epoch};}
function fmt(v,sym){return v==null||!Number.isFinite(v)?"—":v.toFixed(sym.includes("JPY")?3:5);}
function render(){const syms=selected(),results=syms.map(calc).filter(Boolean);$("marketCount").textContent=syms.length;$("buyCount").textContent=results.filter(x=>x.direction==="BUY").length;$("sellCount").textContent=results.filter(x=>x.direction==="SELL").length;$("lastUpdate").textContent=new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",second:"2-digit"});if(!results.length)return;
results.sort((a,b)=>({BUY:0,SELL:1,WAIT:2}[a.direction]-({BUY:0,SELL:1,WAIT:2}[b.direction])));
$("signals").innerHTML=results.map(x=>{const cl=x.direction.toLowerCase(),pill=x.direction==="WAIT"?"wait":cl;return `<article class="card signal ${cl}"><div class="signal-head"><div><b>${names[x.sym]||x.sym}</b><div class="small">Price ${fmt(x.price,x.sym)} · ${new Date(x.epoch*1000).toLocaleTimeString()}</div></div><span class="pill ${pill}">${x.direction} ${x.score}/6</span></div><div class="metrics"><div class="metric"><span class="k">RSI 14</span><b>${x.rsi.toFixed(1)}</b></div><div class="metric"><span class="k">Stop estimate</span><b>${fmt(x.sl,x.sym)}</b></div><div class="metric"><span class="k">Target estimate</span><b>${fmt(x.tp,x.sym)}</b></div></div><div class="small">Checks: ${x.reasons.length?x.reasons.join(" · "):"No strong directional agreement"}${x.direction!=="WAIT"?" · ATR-based levels are estimates":""}</div></article>`;}).join("");}
$("connectBtn").addEventListener("click",start);$("stopBtn").addEventListener("click",stop);
$("refreshBtn").addEventListener("click",()=>{if(!active){toast("Start the scanner first.");return;}selected().forEach(sym=>send({ticks_history:sym,count:300,end:"latest",style:"candles",granularity:timeframe()}));toast("Refreshing candle history…");});
$("timeframe").addEventListener("change",()=>{if(active){Object.keys(candleMap).forEach(k=>delete candleMap[k]);selected().forEach(sym=>send({ticks_history:sym,count:300,end:"latest",style:"candles",granularity:timeframe()}));}});
$("symbols").addEventListener("change",()=>{if(active){stop();start();}});$("threshold").addEventListener("change",render);
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.deferredPrompt=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!window.deferredPrompt)return;window.deferredPrompt.prompt();await window.deferredPrompt.userChoice;window.deferredPrompt=null;$("installBtn").hidden=true;});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&active)status("Backgrounded — Android may pause scanning","var(--amber)");else if(active&&ws?.readyState===1)status("Connected · live scanning","var(--green)");});
})();