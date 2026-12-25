"use strict";
const creatures = [
 ["こけまる","森",85,28,32,34,"苔むした石に住む小さな妖怪。雨の日は元気いっぱい。"],
 ["からかさ童子","風",72,35,38,24,"古い傘から生まれた、いたずら好きな一つ目の妖怪。"],
 ["ほおずき火","火",68,29,51,21,"夕暮れの道を照らす、ほのかな橙色の火の妖怪。"],
 ["ゆきぽん","氷",78,22,48,33,"小さな雪玉から生まれる。春になると山の奥へ帰る。"],
 ["葉っぱたぬき","土",95,32,25,42,"葉っぱを頭に乗せると、いろいろな姿に変身できる。"],
 ["ちゃがま眼","幻",88,30,36,43,"お茶をいれると目を覚ます、のんびりした釜の妖怪。"],
 ["あかつの丸","火",110,45,18,38,"力持ちだけど心はやさしい。困っている人を助ける。"],
 ["ふたしっぽ","霊",76,38,41,28,"二本のしっぽを揺らして、忘れ物を見つけてくれる。"],
 ["さら河童","水",102,36,27,46,"水辺で遊ぶのが大好き。頭のお皿には不思議な水がたまる。"],
 ["折り羽","風",65,24,52,26,"古い折り紙に命が宿った妖怪。風に乗って旅をする。"],
 ["青火ぼう","霊",115,42,78,38,"夜の山道に現れ、人を安全な場所まで導いてくれる。"],
 ["銀尾こぎつね","幻",125,58,73,42,"三本の銀の尾を持ち、月明かりで幻をつくる。"],
 ["のびくび姫","幻",120,47,70,53,"遠い場所まで見渡せる不思議な首。少し内気な性格。"],
 ["石社がめ","土",170,56,33,88,"小さな社を背負う古の亀。大切なものを守る。"],
 ["雨雲こぞう","水",128,37,82,51,"小さな雲を自由に動かし、雨を呼ぶことができる。"],
 ["風切り天狗","風",134,78,56,46,"赤い羽団扇でつむじ風を起こす。山の守り手。"],
 ["金甲かぶと","土",160,80,31,78,"黄金の甲冑をまとった武者妖怪。正々堂々と戦う。"],
 ["海月幽灯","水",112,44,89,44,"深い海から漂ってきた、灯りをまとったクラゲの妖怪。"],
 ["桜の精こはる","森",136,41,92,58,"春の桜に宿り、疲れた心に元気を届ける。"],
 ["雷牙おおかみ","雷",143,86,58,54,"雷鳴とともに駆ける。青い毛並みには電気が走る。"],
 ["焔羽ほむら","火",205,125,112,82,"赤い炎の翼を広げる伝説の鳥。夜明け前に現れる。"],
 ["白金九尾","幻",187,89,155,78,"九本の尾に神秘の力を宿す。幻と知恵の妖怪。"],
 ["月影武者","霊",220,135,76,115,"満月の夜だけ姿を現し、古い約束を守り続ける。"],
 ["夢喰いまくら","幻",175,68,158,91,"悪い夢を食べて、眠る人に楽しい夢を届ける。"],
 ["翠玉龍","森",215,113,129,99,"緑の龍。宝珠には森の命が宿っている。"],
 ["星渡りネコ","星",182,101,145,82,"夜空の星を渡り歩き、まだ知らない世界へ旅をする。"],
 ["金翼しし","光",237,147,81,130,"黄金の翼を持つ聖なる獅子。仲間を強い結界で守る。"],
 ["氷晶龍","氷",285,163,192,132,"氷の結晶をまとった古龍。冬の静寂をつかさどる。"],
 ["暁天つばさ","光",269,146,225,122,"夜明けの光から生まれた奇跡の鳥。やみを照らす。"],
 ["天星大蛇","星",310,195,210,162,"星々の海を旅する伝説の妖怪。宇宙の秘密を知っている。"]
].map((v,i)=>({id:i+1,name:v[0],element:v[1],hp:v[2],attack:v[3],magic:v[4],defense:v[5],desc:v[6],rarity:i<10?"N":i<20?"R":i<27?"SR":"UR",sheet:Math.floor(i/10),col:i%5,row:Math.floor(i%10/5)}));
const $ = id=>document.getElementById(id);
const rarityNames={N:"ノーマル",R:"レア",SR:"スーパーレア",UR:"ウルトラレア"};
const fallback=["🌱","☂","🏮","❄","🍃","🫖","👹","🐈","🐢","🕊","🔥","🦊","👻","🐢","☁","👺","🪲","🪼","🌸","🐺","🦅","🦊","⚔","🌙","🐉","🐈","🦁","🐉","☀","🐲"];
const STORE="philotots-yokai-summon-v1";
let state={records:{},seen:{},last:[]},filter="all",reveal=false,activeTab="summon";
try {const s=JSON.parse(localStorage.getItem(STORE)||"null");if(s&&s.records&&s.seen&&Array.isArray(s.last))state=s;}catch{}
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));}catch{setMessage("ブラウザに記録を保存できませんでした。");}}
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return(h^h>>>16)>>>0}
function normalize(code){let c=String(code??"").trim().replace(/[０-９]/g,s=>String(s.charCodeAt(0)-65296)).replace(/\s+/g,"");if(/^0\d{12}$/.test(c))c=c.slice(1);return c}
function creatureFor(code){const v=hash("yokai-rarity:v1:"+code)%10000;const [start,size]=v<5000?[0,10]:v<8000?[10,10]:v<9500?[20,7]:[27,3];return creatures[start+hash("yokai-species:v1:"+code)%size]}
function portrait(c,extra=""){return '<div class="portrait '+extra+'" style="--cell-width:'+(c.sheet===1?100:80)+'%;--sheet:url(assets/atlas'+c.sheet+'.webp);--pos:'+(c.col*25)+'% '+(c.row*100)+'%" data-rarity="'+c.rarity+'" role="img" aria-label="'+c.name+'"><span class="sprite"></span><span class="portrait-fallback">'+fallback[c.id-1]+'</span></div>'}
function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function badge(c){return '<span class="rarity-label '+c.rarity.toLowerCase()+'">'+c.rarity+'</span>'}
function render(){
 let count=Object.keys(state.seen).filter(x=>creatures[Number(x)-1]).length;
 $("seenCount").textContent=count;$("collectionCount").textContent=count;
 $("progressBar").style.width=count/30*100+"%";
 $("progressMessage").textContent=count===30?"全種類コンプリート！":count? "あと "+(30-count)+" 種類でコンプリート！":"まだ見ぬ妖怪を探しにいこう";
 const recent=state.last.filter(x=>creatures[x-1]).slice(0,3).map(id=>{let c=creatures[id-1];return '<button class="mini-card" data-creature="'+id+'">'+portrait(c)+ '<div class="name">'+badge(c)+' '+c.name+'</div></button>'}).join("");
 $("recentCards").innerHTML=recent+'<div class="mini-card empty" aria-label="未召喚"><span>?</span></div>'.repeat(Math.max(0,3-Math.min(state.last.length,3)));
 renderDex();renderHistory();bindCards();
}
function renderDex(){
 $("dexGrid").innerHTML=creatures.filter(c=>filter==="all"||c.rarity===filter).map(c=>{
   let unlocked=!!state.seen[c.id],visible=unlocked||reveal;
   return '<button class="dex-card '+(!visible?'locked':'')+'" data-creature="'+c.id+'" data-rarity="'+c.rarity+'" data-visible="'+visible+'" aria-label="'+(visible?c.name:"未発見の妖怪")+'">'+
   '<div class="card-top"><span>No.'+String(c.id).padStart(2,"0")+'</span>'+badge(c)+'</div>'+portrait(c)+(!visible?'<span class="lock-icon">?</span>':'')+
   '<div class="dex-name">'+(visible?c.name:"？？？？")+'</div><div class="sub">'+(visible?(unlocked?"発見済み":c.element+" 属性"):"未発見")+'</div></button>'
 }).join("");
 $("dexLabel").textContent=reveal?"未発見の妖怪も表示中":"発見した妖怪が図鑑に登録されます";
}
function renderHistory(){
 const items=Object.entries(state.records).sort((a,b)=>(b[1].last||0)-(a[1].last||0));
 $("historyCount").textContent=items.length+" 件";
 $("historyList").innerHTML=items.length?items.map(([code,rec])=>{let c=creatures[rec.id-1];if(!c)return "";let day=new Date(rec.last);return '<button class="history-row" data-creature="'+c.id+'">'+portrait(c)+'<div class="history-details"><div>'+badge(c)+' <time>'+esc(day.toLocaleDateString("ja-JP"))+'</time></div><div class="name">'+c.name+'</div><div class="code">'+esc(code)+'</div></div><span class="muted">×'+(rec.count||1)+'</span></button>'}).join(""):'<div class="empty-history">まだ召喚記録がありません。<br>最初のバーコードを探してみよう！</div>';
}
function bindCards(){document.querySelectorAll("[data-creature]").forEach(el=>{el.onclick=()=>{const c=creatures[+el.dataset.creature-1];if(el.dataset.visible==="false"){setLocked(c);return}showCreature(c,state.seen[c.id]?"図鑑登録済み":"妖怪プレビュー",false)}})}
function setLocked(c){$("resultContent").innerHTML='<p class="result-banner">未発見の妖怪</p><div class="locked">'+portrait(c,"result-art")+'</div><h2 class="title">？？？？</h2><p class="result-desc">バーコードを読み込んで、妖怪を発見しよう！</p>'+badge(c);openDialog($("resultDialog"))}
function showCreature(c,banner,isSummon){
 const stats=[["体力",c.hp,310],["攻撃力",c.attack,225],["魔力",c.magic,225],["防御力",c.defense,162]];
 $("resultContent").innerHTML='<div class="result-banner">'+banner+'</div>'+portrait(c,"result-art")+'<h2 class="title">'+c.name+'</h2><p class="subtitle">No.'+String(c.id).padStart(2,"0")+'　'+c.element+' 属性</p>'+badge(c)+' <span class="'+c.rarity.toLowerCase()+'" style="font-size:13px;font-weight:800">'+rarityNames[c.rarity]+'</span><p class="result-desc">'+c.desc+'</p><div class="stats">'+stats.map(([n,v,max])=>'<div class="stat"><label>'+n+'</label><b>'+v+'</b><div class="stat-bar"><i style="width:'+v/max*100+'%"></i></div></div>').join("")+'</div>';
 openDialog($("resultDialog"));
}
function openDialog(el){if(typeof el.showModal==="function"){if(!el.open)el.showModal()}else{el.setAttribute("open","");el.classList.add("open")}}
function closeDialog(el){if(typeof el.close==="function"){if(el.open)el.close()}else{el.removeAttribute("open");el.classList.remove("open")}}
function summon(raw){
 const code=normalize(raw);
 if(!code||code.length<4||code.length>80||!/^[\x21-\x7e]+$/.test(code)){setMessage("バーコード番号を4〜80文字で入力してください。");return false}
 stopCamera();setMessage("");
 const existed=Object.prototype.hasOwnProperty.call(state.records,code);const c=existed&&creatures[state.records[code].id-1]?creatures[state.records[code].id-1]:creatureFor(code);
 const isNew=!state.seen[c.id];const now=Date.now();
 state.records[code]={id:c.id,first:existed?state.records[code].first:now,last:now,count:existed?(state.records[code].count||1)+1:1};
 state.seen[c.id]=true;state.last=[c.id,...state.last.filter(x=>x!==c.id)].slice(0,3);
 save();render();showCreature(c,isNew?"新しい妖怪を発見！":existed?"再召喚！":"召喚成功！",true);return true
}
function showTab(tab){activeTab=tab;if(tab!=="summon")stopCamera();document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===tab));document.querySelectorAll("[data-tab]").forEach(x=>x.setAttribute("aria-selected",x.dataset.tab===tab));render();window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-tab]").forEach(x=>x.onclick=()=>showTab(x.dataset.tab));document.querySelectorAll("[data-goto]").forEach(x=>x.onclick=()=>showTab(x.dataset.goto));
$("filters").querySelectorAll("button").forEach(x=>x.onclick=()=>{filter=x.dataset.filter;$("filters").querySelectorAll("button").forEach(b=>b.classList.toggle("selected",b===x));renderDex();bindCards()});
$("previewToggle").onchange=e=>{reveal=e.target.checked;renderDex();bindCards()};
$("infoButton").onclick=()=>openDialog($("infoDialog"));$("infoClose").onclick=()=>closeDialog($("infoDialog"));$("resultClose").onclick=()=>closeDialog($("resultDialog"));
$("manualToggle").onclick=()=>{$("manualPanel").hidden=!$("manualPanel").hidden;if(!$("manualPanel").hidden){stopCamera();$("codeInput").focus()}};
$("manualSummon").onclick=()=>{if(summon($("codeInput").value))$("codeInput").value=""};
$("codeInput").addEventListener("keydown",e=>{if(e.key==="Enter")$("manualSummon").click()});
function setMessage(message){$("cameraMessage").textContent=message}

// Camera: native BarcodeDetector when supported; independent JAN / EAN decoder for iOS and other browsers.
let stream=null,scanEpoch=0,detector=null,canvas=$("decodeCanvas"),ctx=canvas.getContext("2d",{willReadFrequently:true}),cameraPending=false;
async function getNativeDetector(){if(!("BarcodeDetector" in window))return null;try{const supported=await BarcodeDetector.getSupportedFormats();const desired=["ean_13","ean_8","upc_a","upc_e","code_128","code_39","itf","codabar"].filter(f=>supported.includes(f));return desired.length?new BarcodeDetector({formats:desired}):null}catch{return null}}
function cameraUI(active){$("video").hidden=!active;$("scannerIdle").hidden=active;$("scanGuide").hidden=!active;$("startCamera").hidden=active;$("stopCamera").hidden=!active;$("scannerStatus").textContent=active?"読取中":"待機中";$("scannerStatus").classList.toggle("live",active)}
function stopCamera(){scanEpoch++;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$("video").srcObject=null;cameraUI(false);cameraPending=false;$("startCamera").disabled=false}
async function startCamera(){if(stream||cameraPending)return;stopCamera();const epoch=++scanEpoch;cameraPending=true;$("startCamera").disabled=true;setMessage("カメラの使用を許可してください。");
 try{if(!navigator.mediaDevices?.getUserMedia)throw new Error("camera-not-supported");const opened=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false});
  if(epoch!==scanEpoch||activeTab!=="summon"){opened.getTracks().forEach(t=>t.stop());return}
  stream=opened;$("video").srcObject=stream;cameraUI(true);await $("video").play();detector=await getNativeDetector();if(epoch!==scanEpoch)return;setMessage("商品のバーコード全体を横向きに収め、少しずつ距離を調整してね。");scanLoop(epoch)
 }catch(e){if(epoch!==scanEpoch)return;stopCamera();setMessage("カメラを利用できません。ブラウザのカメラ許可を確認するか、写真または番号入力をお試しください。")}
 finally{if(epoch===scanEpoch){cameraPending=false;$("startCamera").disabled=false}}
}
$("startCamera").onclick=startCamera;$("stopCamera").onclick=()=>{stopCamera();setMessage("")};
window.addEventListener("pagehide",stopCamera);document.addEventListener("visibilitychange",()=>{if(document.hidden)stopCamera()});
async function scanLoop(epoch){if(epoch!==scanEpoch||!stream)return;let video=$("video");if(video.readyState>=2&&video.videoWidth){
 try{let code=null;
 if(detector){try{const hits=await detector.detect(video);if(hits.length)code=hits[0].rawValue}catch{}}
 if(!code&&epoch===scanEpoch)code=decodeSource(video,video.videoWidth,video.videoHeight);
 if(epoch!==scanEpoch)return;if(code&&summon(code))return
 }catch{}
 }if(epoch===scanEpoch)setTimeout(()=>scanLoop(epoch),200)}

// EAN-13, JAN-13, EAN-8 and UPC-A fallback; analyze run lengths, parity, checksum.
const L=["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
const G=["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"];
const parity=["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
function bitRuns(b){const a=[];let n=1;for(let i=1;i<b.length;i++){if(b[i]===b[i-1])n++;else{a.push(n);n=1}}a.push(n);return a}
const patterns=[...L.map((b,i)=>({digit:i,kind:"L",r:bitRuns(b)})),...G.map((b,i)=>({digit:i,kind:"G",r:bitRuns(b)}))];
function checksum(code){let sum=0,weight=3;for(let i=code.length-2;i>=0;i--){sum+=+code[i]*weight;weight=4-weight}return (10-sum%10)%10===+code.at(-1)}
function decodeDigit(runs,p,module,allowG){const group=runs.slice(p,p+4).map(x=>x.n),total=group.reduce((a,b)=>a+b,0),mu=total/7;if(mu/module<.65||mu/module>1.45)return null;let best=null,error=Infinity;for(const p of patterns){if(!allowG&&p.kind!=="L")continue;let e=p.r.reduce((s,v,i)=>s+(group[i]/mu-v)**2,0);if(e<error){error=e;best=p}}return error<1.65?best:null}
function guard(runs,p,len,module){for(let j=0;j<len;j++)if(!runs[p+j]||runs[p+j].n/module<.40||runs[p+j].n/module>1.75)return false;return true}
function decodeRuns(runs){
 for(const spec of [[59,6,95],[43,4,67]]){
  const [len,digits,modules]=spec;
  for(let start=0;start<=runs.length-len;start++){
   if(!runs[start].black)continue;
   // A quiet zone before the start greatly reduces accidental checksum matches.
   let total=0;for(let i=start;i<start+len;i++)total+=runs[i].n;const module=total/modules;if(module<.8)continue;
   if(start>0&&runs[start-1].n<module*3)continue;
   if(start+len<runs.length&&runs[start+len].n<module*3)continue;
   const center=start+3+digits*4,end=start+len-3;
   if(!guard(runs,start,3,module)||!guard(runs,center,5,module)||!guard(runs,end,3,module))continue;
   let left="",right="",kinds="",valid=true;
   for(let i=0;i<digits;i++){let d=decodeDigit(runs,start+3+i*4,module,digits===6);if(!d){valid=false;break}left+=d.digit;kinds+=d.kind}
   if(!valid)continue;
   for(let i=0;i<digits;i++){let d=decodeDigit(runs,center+5+i*4,module,false);if(!d){valid=false;break}right+=d.digit}
   if(!valid)continue;
   let prefix=digits===6?parity.indexOf(kinds):"";
   if(prefix===-1)continue;let code=String(prefix)+left+right;
   if(checksum(code))return code;
  }
 }
 return null
}
function decodeLine(gray){let low=255,hi=0;for(let i=0;i<gray.length;i++){low=Math.min(low,gray[i]);hi=Math.max(hi,gray[i])}if(hi-low<45)return null;
 for(const ratio of [.48,.63,.35]){
  const threshold=low+(hi-low)*ratio;let runs=[],black=gray[0]<threshold,n=0;
  for(const g of gray){const b=g<threshold;if(b!==black){runs.push({black,n});black=b;n=0}n++}runs.push({black,n});
  let result=decodeRuns(runs)||decodeRuns(runs.slice().reverse());if(result)return result
 }
 return null
}
function decodeSource(source,width,height,rotated=false){
 if(!width||!height)return null;
 const max=1100;let scale=Math.min(1,max/Math.max(width,height));let w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));canvas.width=w;canvas.height=h;ctx.drawImage(source,0,0,w,h);let rgba=ctx.getImageData(0,0,w,h).data;
 function line(vert,pct){const len=vert?h:w,other=vert?w:h,mid=Math.round((other-1)*pct),gray=new Float32Array(len);for(let i=0;i<len;i++){let s=0,c=0;for(let d=-1;d<=1;d++){let q=mid+d;if(q<0||q>=other)continue;const idx=(vert?(i*w+q):(q*w+i))*4;s+=.299*rgba[idx]+.587*rgba[idx+1]+.114*rgba[idx+2];c++}gray[i]=s/c}return decodeLine(gray)}
 for(const p of [.5,.44,.56,.37,.63,.3,.7,.23,.77]){const code=line(false,p);if(code)return code}
 if(rotated)for(const p of [.5,.4,.6,.3,.7,.2,.8]){const code=line(true,p);if(code)return code}
 return null
}
$("photoButton").onclick=()=>{stopCamera();$("photoInput").click()};
$("photoInput").onchange=async e=>{const file=e.target.files[0];e.target.value="";if(!file)return;setMessage("写真のバーコードを読み取り中…");let url=URL.createObjectURL(file);
 try{let img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url});let code=null;const d=await getNativeDetector();if(d){try{let hits=await d.detect(img);if(hits.length)code=hits[0].rawValue}catch{}}
 if(!code)code=decodeSource(img,img.naturalWidth,img.naturalHeight,true);if(!code||!summon(code))setMessage("バーコードを読み取れませんでした。明るい場所で、バーコードだけに近づいて撮影するか、番号を入力してください。")
 }catch{setMessage("写真を読み込めませんでした。違う写真を選ぶか番号を入力してください。")}finally{URL.revokeObjectURL(url)}
};
render();
