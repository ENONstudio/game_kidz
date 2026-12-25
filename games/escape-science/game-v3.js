'use strict';
const $=id=>document.getElementById(id);
const key='philotots.science.escape.v1';
const experiments=[
{id:'magnet',title:'磁石',label:'磁石',icon:'🧲',note:'引きつける物を調べる',done:'道具棚の鍵を発見',x:86,y:60},
{id:'circuit',title:'電気回路',label:'回路',icon:'💡',note:'豆電球を光らせる',done:'ライトを発見',x:65,y:73},
{id:'water',title:'水の体積',label:'メスシリンダー',icon:'💧',note:'石の体積を測る',done:'石の体積：25 mL',digit:'5',x:40,y:69},
{id:'balance',title:'てんびん',label:'てんびん',icon:'⚖️',note:'おもりで重さを測る',done:'石の重さ：57 g',digit:'7',x:54,y:55},
{id:'light',title:'光と影',label:'光の実験',icon:'🔦',note:'影の大きさを調べる',done:'近づけると影が大きくなる',digit:'3',x:88,y:22},
{id:'pendulum',title:'振り子',label:'振り子',icon:'⏱️',note:'長さと振れる速さ',done:'いちばん短い振り子：8回',digit:'8',x:57,y:31},
{id:'filter',room:1,title:'ろ過',icon:'🧪',note:'水と砂を分ける',done:'小棚の鍵を発見'},
{id:'micro',room:1,title:'顕微鏡',icon:'🔬',note:'標本を観察する',done:'低倍率：40倍',digit:'4'},
{id:'solution',room:1,title:'水溶液',icon:'⚗️',note:'水溶液の重さ',done:'水溶液：56 g',digit:'6'},
{id:'seed',room:1,title:'種子の発芽',icon:'🌱',note:'発芽に必要な条件',done:'発芽の条件：3つ',digit:'3'},
{id:'air',room:2,title:'空気と水',icon:'💨',note:'体積の変化を見る',done:'空気：5 mL・観察箱の鍵',digit:'5'},
{id:'reflect',room:2,title:'光の反射',icon:'🪞',note:'光の進む方向',done:'反射角：30度',digit:'3'},
{id:'moon',room:2,title:'月の観察',icon:'🌕',note:'太陽・地球・月の位置',done:'満月の位置：4',digit:'4'},
{id:'sound',room:2,title:'音と振動',icon:'🎵',note:'音の高さを比べる',done:'高い音：8回の振動',digit:'8'}
];
const stations1=[
{id:'board',label:'黒板',area:[23,20,29,29],photo:[30,33]},
{id:'cabinet',label:'左のガラス棚',area:[0,5,22,63],photo:[4,38]},
{id:'pendulum',label:'黒板の右の細長い棚',area:[52.5,19,9,34],photo:[61,32]},
{id:'exit',label:'木の扉',area:[62,8,20,58],photo:[82,42]},
{id:'light',label:'右の窓',area:[83,0,17,52],photo:[100,20]},
{id:'magnet',label:'流し台の赤青の器具',area:[80,53,20,16],photo:[100,63]},
{id:'water',label:'実験台のガラス器具',area:[25,44,20.5,30],photo:[36,63]},
{id:'balance',label:'実験台のてんびん',area:[46,51,15,15],photo:[56,54]},
{id:'circuit',label:'実験台の電池と導線',area:[49,66,17,12],photo:[68,78]},
{id:'drawer1',label:'左側の棚の下の戸',area:[0,68,22,32],photo:[4,90]}
];
const stations2=[
{id:'back1',label:'左の入口',area:[9,8,18,59],photo:[12,42]},
{id:'board2',label:'掲示板',area:[28,19,10,20],photo:[29,30]},
{id:'box2',label:'中央の標本棚',area:[38,14,28,43],photo:[49,49]},
{id:'door2',label:'右の扉',area:[66,8,19,59],photo:[85,42]},
{id:'filter',label:'ろうとの実験器具',area:[12,51,15,35],photo:[16,70]},
{id:'micro',label:'顕微鏡と標本',area:[33,50,27,36],photo:[41,69]},
{id:'solution',label:'水溶液のビーカー',area:[60,62,14,24],photo:[77,73]},
{id:'seed',label:'植物の鉢',area:[82,47,17,20],photo:[100,57]}
];
const stations3=[
{id:'back2',label:'左の入口',area:[12,10,20,55],photo:[17,42]},
{id:'board3',label:'黒板と観察表',area:[37,20,27,29],photo:[50,33]},
{id:'final',label:'右の出口と暗号錠',area:[70,9,15,56],photo:[88,38]},
{id:'air',label:'注射器の実験台',area:[7,48,14,33],photo:[4,70]},
{id:'reflect',label:'光の実験装置',area:[24,50,31,30],photo:[33,69]},
{id:'moon',label:'太陽と地球と月の模型',area:[70,50,14,24],photo:[90,65]},
{id:'sound',label:'音叉と水の器',area:[84,52,16,28],photo:[100,70]}
];
const rooms=[{name:'理科室',art:'--science-room-art',stations:stations1},{name:'理科準備室',art:'--science-room2-art',stations:stations2},{name:'観察実験室',art:'--science-room3-art',stations:stations3}];
const defaults=()=>({version:2,started:false,solved:[],found:[],cabinet:false,board:false,board2:false,board3:false,gate1:false,gate2:false,lens:false,mirror:false,room:0,complete:false,elapsed:0});
let state=defaults();
try{const d=JSON.parse(localStorage.getItem(key));if(d&&[1,2].includes(d.version)&&Array.isArray(d.solved)){state={...defaults(),...d,version:2,solved:d.solved.filter(v=>experiments.some(e=>e.id===v))};if(d.version===1){state.gate1=!!d.complete;state.complete=false;state.room=0;}}}catch{}
state.room=state.room===2&&state.gate2?2:state.room===1&&state.gate1?1:0;
if(state.complete&&!state.gate2)state.complete=false;
state.found=Array.isArray(state.found)?state.found.filter(id=>experiments.some(e=>e.id===id)):[];
state.found=[...new Set([...state.found,...state.solved])];
let current=null,selection=new Set(),choice=null,toastTimer;
let last=Date.now();
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const solved=id=>state.solved.includes(id);
const timeString=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function finishPuzzle(id){if(!solved(id)){state.solved.push(id);save();render();toast('実験成功！ノートに記録したよ。');}}
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500);}
const roomExperiments=r=>experiments.filter(e=>(e.room||0)===r);
const roomSolved=r=>roomExperiments(r).every(e=>solved(e.id));
const roomAvailable=r=>r===0||(r===1&&state.gate1)||(r===2&&state.gate2);
function render(){
 const room=rooms[state.room];
 $('timer').textContent=timeString(state.elapsed);
 $('pips').innerHTML=[state.gate1,state.gate2,state.complete].map(v=>'<i class="pip '+(v?'done':'')+'"></i>').join('');
 $('progressText').textContent=state.solved.length+' / '+experiments.length;
 $('statusText').textContent=state.complete?'脱出成功！':roomSolved(state.room)?'この部屋の実験完了。扉と手がかりを確認しよう。':room.name+'を探索しよう';
 $('roomName').textContent=room.name;$('roomStage').textContent=(state.room+1)+' / 3';
 $('roomImage').setAttribute('aria-label',room.name+'の室内。画像の中をタップして探索する。');
 $('roomImage').style.backgroundImage='var('+room.art+')';
 if($('hotspots').dataset.room!==String(state.room)||!$('hotspots').children.length){
   $('hotspots').dataset.room=String(state.room);
   $('hotspots').innerHTML=room.stations.map(s=>{const [l,t,w,h]=s.area;return '<button type="button" class="scene-target" aria-label="'+s.label+'を調べる" data-station="'+s.id+'" style="left:'+l+'%;top:'+t+'%;width:'+w+'%;height:'+h+'%"></button>';}).join('');
 }
 const orders=[state.board?'水の体積 → てんびん → 光と影 → 振り子':'',state.board2?'顕微鏡 → 水溶液 → 発芽':'',state.board3?'空気と水 → 光の反射 → 月の観察 → 音と振動':''];
 $('notes').innerHTML=rooms.map((r,i)=>{
   if(!roomAvailable(i))return '';
   const all=roomExperiments(i),known=all.filter(e=>state.found.includes(e.id)||solved(e.id));
   const rows=known.map(e=>'<div class="note-row '+(solved(e.id)?'done':'')+'"><span class="note-symbol">'+e.icon+'</span><div><strong>'+e.title+'</strong><small>'+(solved(e.id)?e.done:e.note)+'</small></div><span class="note-number">'+(solved(e.id)?(e.digit||'✓'):'–')+'</span></div>').join('');
   const unknown=all.length-known.length;
   return '<details class="room-notes" '+(i===state.room?'open':'')+'><summary>'+r.name+' <span>'+all.filter(e=>solved(e.id)).length+'/'+all.length+'</span></summary>'+rows+(unknown?'<div class="note-row undiscovered"><span class="note-symbol">？</span><div><strong>未発見の実験</strong><small>この部屋を探索しよう</small></div><span class="note-number">'+unknown+'件</span></div>':'')+(orders[i]?'<div class="order-card">暗号の順番：<strong>'+orders[i]+'</strong></div>':'')+'</details>';
 }).join('');
 $('orderNote').textContent=state.complete?'すべての謎を解き明かした！':'タップすると各部屋の実験記録を確認できる。';
 const items=[];
 if(solved('magnet'))items.push({icon:'🔑',label:state.cabinet?'棚の鍵（使用済）':'道具棚の鍵',desc:'磁石の実験で見つけた鍵。道具棚を開けられる。'});
 if(solved('circuit'))items.push({icon:'🔦',label:'ライト',desc:'回路の実験で見つけたライト。光と影の実験に使える。'});
 if(state.cabinet)items.push({icon:'🪨',label:'小さな石',desc:'道具棚に入っていた石。体積と重さを測ってみよう。'});
 if(solved('filter'))items.push({icon:'🗝️',label:state.lens?'小棚の鍵（使用済）':'小棚の鍵',desc:'理科準備室のろ過実験で見つけた鍵。理科室の小さな戸の鍵穴に合いそう。'});
 if(state.lens)items.push({icon:'🔍',label:'接眼レンズ',desc:'理科室の小棚に入っていた。理科準備室の顕微鏡に取り付けられる。'});
 if(solved('air'))items.push({icon:'🗝️',label:state.mirror?'観察箱の鍵（使用済）':'観察箱の鍵',desc:'観察実験室で見つけた鍵。理科準備室の標本棚にあった観察箱に合いそう。'});
 if(state.mirror)items.push({icon:'🪞',label:'小さな鏡',desc:'理科準備室の観察箱から見つけた鏡。観察実験室で光を反射させられる。'});
 $('inventoryCount').textContent=items.length+' 個';
 $('items').innerHTML=items.map((i,n)=>'<button class="item filled" data-item="'+n+'"><span class="item-emoji">'+i.icon+'</span>'+i.label+'</button>').join('')+Array.from({length:Math.max(0,4-items.length)},()=>'<div class="item empty" aria-hidden="true">＋</div>').join('');
 document.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>openInfo(items[+b.dataset.item].label,items[+b.dataset.item].desc,items[+b.dataset.item].icon));
}
function show(title,kicker,body){
 const station=rooms[state.room].stations.find(s=>s.id===current), inspection=!!station&&kicker!=='MISSION COMPLETE';
 const m=$('modal');m.dataset.inspection=String(inspection);
 $('close').textContent=inspection?'戻る':'×';$('close').setAttribute('aria-label',inspection?'部屋に戻る':'閉じる');
 $('modalTitle').textContent=title;$('modalKicker').textContent=kicker;
 const closeup=inspection?'<div class="detail-photo" role="img" aria-label="'+station.label+'の拡大画像" style="--scene-art:var('+rooms[state.room].art+');--detail-x:'+station.photo[0]+'%;--detail-y:'+station.photo[1]+'%"></div>':'';
 $('modalBody').innerHTML=closeup+body;
 if(!m.open)m.showModal();
 m.scrollTop=0;$('modalBody').scrollTop=0;m.querySelector('.modal-inner').scrollTop=0;
}
function closeModal(){if($('modal').open)$('modal').close();current=null;}
function openInfo(title,description,icon){current='info';show(title,'もちもの','<div class="lock-mark">'+icon+'</div><p>'+description+'</p><button class="primary" id="ack">閉じる</button>');$('ack').onclick=closeModal;}
const hintTexts={
board:'黒板の順番は、最後の出口で数字を並べる順番だよ。',
magnet:'磁石につくのは、鉄でできた物。木・ガラス・アルミニウムは選ばないよ。',
cabinet:'磁石の実験を解くと、道具棚を開けるものが見つかるよ。',
water:'水だけの目盛りから、石を入れたあとの目盛りがどれだけ増えたかな？',
balance:'50gのおもりを置いて、まだ石の方が重ければ小さなおもりを足そう。',
circuit:'電気が流れる道は、電池から豆電球を通って電池に戻るひと続きの道だよ。すき間に電気が通る物を入れよう。',
light:'ライトが物に近いほど、スクリーンに映る影は大きくなるよ。',
pendulum:'短い振り子ほど往復する時間が短いよ。同じ時間内に多く往復するのは？',
exit:'4つの数字が記録された実験ノートと、黒板に書かれた順番を見直そう。',
drawer1:'理科準備室で手に入る小さな鍵が必要だよ。',
filter:'ろ紙は水を通し、砂のように水に溶けていない物をとどめるよ。',
micro:'最初は低い倍率で広い範囲を観察してから、倍率を上げよう。',
solution:'水と食塩を合わせた重さを考えよう。溶けても重さは消えないよ。',
seed:'種子の発芽には、水・空気・適当な温度が必要だよ。',
box2:'観察実験室で手に入る鍵が必要みたいだ。',
board2:'掲示板の順番をノートで確認してね。',
door2:'理科準備室の実験記録を掲示板の順番に並べよう。',
air:'空気は圧力をかけると体積が変わりやすい。水はほとんど縮まないよ。',
reflect:'鏡の面に垂直な線から測った入射角と反射角は同じだよ。',
moon:'太陽と反対側に月があると、地球から月の明るい面全体が見えるよ。',
sound:'同じ時間により多く振動するほうが、音は高くなるよ。',
board3:'観察表を確認して順番を覚えよう。',
final:'三つ目の部屋の観察表に従って暗号を入力しよう。'
};
function hintButton(id){return '<button class="secondary" id="localHint">💡 ヒント</button><div class="hintline" id="hintline" hidden></div>';}
function bindHint(id){$('localHint').onclick=()=>{$('hintline').hidden=false;$('hintline').textContent=hintTexts[id];};}
function feedback(msg,good=false){const f=$('feedback');if(f){f.textContent=msg;f.className='feedback '+(good?'good':'bad');}}
function resultBox(id,details){const e=experiments.find(e=>e.id===id);return '<div class="clue">✓ 実験成功！<br><strong>'+details+'</strong></div><p>'+e.done+'。実験ノートに記録しておいたよ。</p><button class="primary" id="done">部屋に戻る</button>';}
function report(id,details){finishPuzzle(id);show(experiments.find(e=>e.id===id).title,'実験結果',resultBox(id,details));$('done').onclick=closeModal;}
function selectBtns(items,multi=false){return '<div class="option-grid">'+items.map(([value,emoji,label])=>'<button class="option big" data-choice="'+value+'"><span class="obj">'+emoji+'</span>'+label+'</button>').join('')+'</div>';}
function bindChoices(multi=false,callback=()=>{}){document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{const v=b.dataset.choice;if(multi){if(selection.has(v))selection.delete(v);else selection.add(v);b.classList.toggle('active',selection.has(v));b.setAttribute('aria-pressed',selection.has(v));}else{choice=v;document.querySelectorAll('[data-choice]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b);});}callback();});}
function openStation(id){if(!rooms[state.room].stations.some(s=>s.id===id))return;current=id;selection=new Set();choice=null;if(!state.started){state.started=true;save();}if(experiments.some(e=>e.id===id)&&!state.found.includes(id)){state.found.push(id);save();render();}
 if(id==='back1'){moveRoom(0);return;}
 if(id==='back2'){moveRoom(1);return;}
 if(id==='door2'){openGate(1);return;}
 if(id==='final'){openGate(2);return;}
 if(id==='drawer1'){openStorage('lens');return;}
 if(id==='box2'){openStorage('mirror');return;}
 if(id==='board2'||id==='board3'){openOrder(id);return;}
 if(id==='board'){
   state.board=true;save();render();show('黒板','手がかり','<div class="visual" style="background:#2f5143;color:#f4efcd;text-align:center;border:8px solid #a48c59;box-shadow:inset 0 0 18px #193b2e"><p style="font-size:17px;margin-top:0">次の部屋へ進む暗号は実験結果の数字。<br>次の順番に並べよう。</p><div style="font-size:19px;font-weight:800;line-height:2.1">💧 水の体積<br>⚖️ てんびん<br>🔦 光と影<br>⏱️ 振り子</div><p style="font-size:13px">先生からの挑戦状</p></div><button class="primary" id="ack">ノートに書いて戻る</button>');$('ack').onclick=closeModal;return;
 }
 if(id==='cabinet'){
   if(state.cabinet){show('道具棚','探索','<div class="lock-mark">🪨</div><p>棚は開いている。中にあった石を使って、実験台の器具を調べてみよう。</p><button class="primary" id="ack">部屋に戻る</button>');$('ack').onclick=closeModal;return;}
   show('道具棚','探索','<div class="lock-mark">🔒</div><p>棚には鍵がかかっている。中には石や実験用のおもりが見える。</p>'+(solved('magnet')?'<button class="primary" id="useKey">🔑 道具棚の鍵を使う</button>':'<p class="clue">まずは鍵を探そう。</p>')+hintButton(id));bindHint(id);
   if(solved('magnet'))$('useKey').onclick=()=>{state.cabinet=true;save();render();toast('道具棚を開けて小さな石を手に入れた！');openStation('cabinet');};return;
 }
 if(id==='exit'){openGate(0);return;}
 if(solved(id)){const e=experiments.find(e=>e.id===id);show(e.title,'実験結果',resultBox(id,e.digit?'暗号の数字：'+e.digit:({magnet:'道具棚の鍵',circuit:'ライト',filter:'小棚の鍵'}[id]||'記録済み')));$('done').onclick=closeModal;return;}
 if((experiments.find(e=>e.id===id)?.room||0)>0){openNewExperiment(id);return;}
 if((id==='water'||id==='balance')&&!state.cabinet){show(experiments.find(e=>e.id===id).title,'まだ実験できない','<div class="lock-mark">🔒</div><p>実験に必要な石が道具棚に入っている。先に棚を開けよう。</p><button class="primary" id="ack">部屋に戻る</button>');$('ack').onclick=closeModal;return;}
 if(id==='light'&&!solved('circuit')){show('光と影','まだ実験できない','<div class="lock-mark">🔦</div><p>光を当てるためのライトが必要だ。電気回路の実験台を調べてみよう。</p><button class="primary" id="ack">部屋に戻る</button>');$('ack').onclick=closeModal;return;}
 if(id==='magnet'){
  show('磁石の実験','実験台','<p>磁石に引きつけられるものを、<strong>すべて</strong>選ぼう。</p>'+selectBtns([['nail','🔩','鉄の釘'],['wood','🪵','木片'],['clip','📎','鉄のクリップ'],['glass','🫙','ガラスびん'],['screw','⚙️','鉄のねじ'],['foil','▱','アルミはく']],true)+'<button class="primary" id="check">磁石を近づける</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));bindChoices(true);bindHint(id);$('check').onclick=()=>{if(selection.size===3&&['nail','clip','screw'].every(x=>selection.has(x)))report(id,'道具棚の鍵を発見！');else feedback('磁石につく物とつかない物を、もう一度考えよう。');};return;
 }
 if(id==='circuit'){
  show('電気回路','実験台','<p>豆電球と電池はつながっているけれど、回路にすき間がある。すき間に何を入れると光るかな？</p><div class="visual device"><div class="return-wire" aria-hidden="true"></div><span class="battery">＋ 電池 −</span><span class="wire"></span><span id="gap" style="font-size:25px;color:#8a6f54">？</span><span class="wire"></span><span class="bulb" id="bulb">💡</span></div>'+selectBtns([['wood','🪵','木片'],['copper','🧵','銅の導線'],['rubber','◯','ゴム']])+'<button class="primary" id="check">スイッチを入れる</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));bindChoices();bindHint(id);$('check').onclick=()=>{if(choice==='copper'){$('bulb').classList.add('lit');$('gap').textContent='━';feedback('豆電球が光った！',true);$('check').disabled=true;setTimeout(()=>{if(current===id)report(id,'ライトを発見！');else finishPuzzle(id);},600);}else feedback('豆電球は光らない。電気を通す物を選ぼう。');};return;
 }
 if(id==='water'){
  const cyl=(num,withStone)=>'<div class="cylinder-wrap"><div class="cylinder"><div class="water" style="height:'+num+'%"></div>'+(withStone?'<div class="stone"></div>':'')+'<b style="bottom:'+num+'%">'+num+' mL</b>'+[10,20,30,40,50,60,70,80,90].map(x=>'<i class="tick" style="bottom:'+x+'%"></i>').join('')+'</div>'+(withStone?'石を入れた後':'水だけ')+'</div>';
  show('水の体積','実験台','<p>メスシリンダーに水を入れ、石をそっと沈めた。石の体積は何 mL？</p><div class="visual cylinders">'+cyl(40,false)+cyl(65,true)+'</div><div class="row">'+[15,25,40,65].map(n=>'<button class="choice" data-choice="'+n+'">'+n+' mL</button>').join('')+'</div><button class="primary" id="check">体積を記録する</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));bindChoices();bindHint(id);$('check').onclick=()=>choice==='25'?report(id,'25 mL → 一の位は 5'):feedback('増えた水の体積を求めてみよう。');return;
 }
 if(id==='balance'){
  show('てんびんの実験','実験台','<p>左の皿には石がのっている。右の皿におもりを組み合わせて、てんびんを水平につり合わせよう。</p><div class="visual"><div class="weight-scale"><div class="balance-center"></div><div class="balance-beam" id="balanceBeam" style="transform:rotate(-8deg)"></div><div class="pan" id="leftPan" style="transform:translateY(9px)">🪨 ？ g</div><div class="pan" id="rightPan" style="transform:translateY(-9px)"><span id="weightTotal">0 g</span><small id="weightStatus">おもりなし</small></div></div><div id="balanceReadout" style="text-align:center;font-weight:800;margin-top:12px">石の方が重い</div></div><div class="row">'+[50,20,10,5,2,1].map(n=>'<button class="choice" data-choice="'+n+'">'+n+' g</button>').join('')+'</div><button class="primary" id="check">つり合いを確認する</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));const total=()=>[...selection].reduce((a,b)=>a+Number(b),0);bindChoices(true,()=>{$('weightTotal').textContent=total()+' g';$('weightStatus').textContent=[...selection].join(' + ')||'おもりなし';const dir=Math.sign(total()-57);$('balanceBeam').style.transform='rotate('+(dir*8)+'deg)';$('leftPan').style.transform='translateY('+(-dir*9)+'px)';$('rightPan').style.transform='translateY('+(dir*9)+'px)';$('balanceReadout').textContent=dir===0?'水平につり合った！':dir<0?'石の方が重い':'おもりの方が重い';});bindHint(id);$('check').onclick=()=>total()===57?report(id,'57 g → 一の位は 7'):feedback(total()<57?'石の方が重いみたい。':'おもりの方が重いみたい。');return;
 }
 if(id==='light'){
  show('光と影の実験','実験台','<p>ライトで丸い物を照らしている。スクリーンにもっとも大きな影を映すには、ライトをどこに置く？</p><div class="visual"><div class="shadow-demo"><div class="beam" id="beam"></div><div class="torch" id="torch">🔦</div><div class="shadow-object"></div><div class="shadow-screen"><div class="shadow-circle" id="shadow" style="width:19px;height:19px"></div></div></div></div><div class="row"><button class="choice" data-choice="far">遠くに置く</button><button class="choice" data-choice="middle">まん中に置く</button><button class="choice" data-choice="near">近くに置く</button></div><button class="primary" id="check">影を観察する</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));bindChoices(false,()=>{const n={far:[5,18],middle:[20,28],near:[40,40]}[choice];$('torch').style.left=n[0]+'%';$('beam').style.left=(n[0]+7)+'%';$('shadow').style.width=n[1]+'px';$('shadow').style.height=n[1]+'px';});bindHint(id);$('check').onclick=()=>choice==='near'?report(id,'大きな影に数字 3 が現れた！'):feedback('影をもっと大きくしてみよう。');return;
 }
 if(id==='pendulum'){
  show('振り子の実験','実験台','<p>おもりの重さと振れ幅が同じ3つの振り子。<strong>同じ時間に最も多く往復するもの</strong>を選ぼう。</p><div class="visual"><div class="pendulums">'+[['A',40,'.43s'],['B',68,'.56s'],['C',100,'.70s']].map(([l,h,d])=>'<div class="pendulum"><div class="pivot"></div><div class="swing" style="height:'+h+'px;--dur:'+d+'"></div></div>').join('')+'</div><div class="pend-label"><span>A・短い</span><span>B・中くらい</span><span>C・長い</span></div></div><div class="row"><button class="choice" data-choice="A">A</button><button class="choice" data-choice="B">B</button><button class="choice" data-choice="C">C</button></div><button class="primary" id="check">往復した回数を記録する</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));bindChoices();bindHint(id);$('check').onclick=()=>choice==='A'?report(id,'観察記録：8 回（暗号 8）'):feedback('振り子の長さと動く速さを比べよう。');return;
 }
}

function moveRoom(target){
 if(!roomAvailable(target))return;
 closeModal();state.room=target;save();render();
 $('roomArt').classList.remove('arrive');void $('roomArt').offsetWidth;$('roomArt').classList.add('arrive');
 toast(rooms[target].name+'に移動したよ。');
 window.scrollTo({top:0,behavior:'instant'});
}
function openStorage(kind){
 const isLens=kind==='lens', id=isLens?'drawer1':'box2', title=isLens?'理科室の小棚':'準備室の観察箱', item=isLens?'接眼レンズ':'小さな鏡', icon=isLens?'🔍':'🪞';
 if(state[kind]){show(title,'探索','<div class="clue">'+icon+' '+item+'は取り出し済み。</div><button class="primary" id="ack">部屋に戻る</button>');$('ack').onclick=closeModal;return;}
 const hasKey=solved(isLens?'filter':'air');
 show(title,'探索','<div class="lock-mark">🔒</div><p>'+(isLens?'棚の下に小さな鍵穴がある。何かが入っているようだ。':'標本棚に小さな鍵付きの箱がある。何かが入っているようだ。')+'</p>'+(hasKey?'<button class="primary" id="useStorageKey">🗝️ '+(isLens?'小棚の鍵':'観察箱の鍵')+'を使う</button>':'<div class="clue">この鍵穴に合う別の鍵が必要だ。</div>')+hintButton(id));bindHint(id);
 if(hasKey)$('useStorageKey').onclick=()=>{state[kind]=true;save();render();show(title,'アイテム発見','<div class="result"><div class="big">'+icon+'</div><h3>'+item+'を手に入れた！</h3><p>別の部屋の実験器具に使えそうだ。</p><button class="primary" id="ack">部屋に戻る</button></div>');$('ack').onclick=closeModal;};
}
function openOrder(id){
 const prep=id==='board2';state[id]=true;save();render();
 const sequence=prep?['🔬 顕微鏡','⚗️ 水溶液','🌱 発芽']:['💨 空気と水','🪞 光の反射','🌕 月の観察','🎵 音と振動'];
 show(prep?'掲示板の記録':'観察実験室の黒板','手がかり','<div class="visual order-display"><p>実験結果の数字を、次の順番に並べよう。</p>'+sequence.map(t=>'<strong>'+t+'</strong>').join('')+'</div><button class="primary" id="ack">ノートに記録する</button>');$('ack').onclick=closeModal;
}
function missingItem(id,title,description){
 show(title,'必要な道具','<div class="lock-mark">🔒</div><p>'+description+'</p><button class="primary" id="ack">部屋に戻る</button>'+hintButton(id));$('ack').onclick=closeModal;bindHint(id);
}
function choiceExperiment(id,title,prompt,visual,options,answer,success,wrong,multi=false,onPick=()=>{}){
 show(title,'実験台','<p>'+prompt+'</p>'+visual+selectBtns(options,multi)+'<button class="primary" id="check">実験結果を確かめる</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));
 bindChoices(multi,onPick);bindHint(id);
 $('check').onclick=()=>{const correct=multi?selection.size===answer.length&&answer.every(v=>selection.has(v)):choice===answer;if(correct)report(id,success);else feedback(wrong);};
}
function openNewExperiment(id){
 if(id==='filter'){
  choiceExperiment(id,'ろ過の実験','砂と水が混ざった液体がある。砂を取り除いて水を分けたい。どの道具を使う？',
  '<div class="visual filter-demo"><div class="filter-vessel"><div class="murky"></div><span>砂と水</span></div><div class="filter-symbol">↓</div><div class="filter-vessel"><div class="clearwater"></div><span>水</span></div></div>',
  [['paper','◭','ろ紙とろうと'],['magnet','🧲','磁石'],['lens','🔍','レンズ']],
  'paper','砂がろ紙に残った。小棚の鍵を発見！','砂は水に溶けていないよ。水を通す道具を探そう。');return;
 }
 if(id==='micro'){
  if(!state.lens){missingItem(id,'顕微鏡','顕微鏡の接眼レンズがなくなっている。以前の部屋の小棚に保管されているようだ。');return;}
  choiceExperiment(id,'顕微鏡の実験','接眼レンズを取り付けた！ 最初に標本の全体を見つけるには、どの倍率から観察するのがよいかな？',
  '<div class="visual microscope-demo"><div class="scope-field" id="scopeField"><span>🔬</span><div class="specimen"></div><small id="scopeLabel">倍率を選ぶ</small></div></div>',
  [['40','40','倍'],['100','100','倍'],['400','400','倍']],
  '40','40倍 → 十の位は 4','倍率が小さいほど、最初に見える範囲は広くなるよ。',false,()=>{if(choice){$('scopeLabel').textContent=choice+' 倍';$('scopeField').style.setProperty('--zoom',choice==='40'?'1':choice==='100'?'1.45':'2.5');}});return;
 }
 if(id==='solution'){
  choiceExperiment(id,'水溶液の実験','50 gの水に6 gの食塩をすべて溶かした。こぼさず、蒸発もしなかった。できた食塩水の重さはいくつ？',
  '<div class="visual mix-demo"><div><span class="mix-icon">💧</span><strong>50 g</strong><small>水</small></div><b>＋</b><div><span class="mix-icon">🧂</span><strong>6 g</strong><small>食塩</small></div><b>＝</b><div><span class="mix-icon">⚗️</span><strong id="mixMass">？ g</strong><small>食塩水</small></div></div>',
  [['44','44','g'],['50','50','g'],['56','56','g']],
  '56','56 g → 一の位は 6','食塩が見えなくなっても、重さがなくなったわけではないよ。',false,()=>{$('mixMass').textContent=choice+' g';});return;
 }
 if(id==='seed'){
  choiceExperiment(id,'種子の発芽','インゲンマメの種子を発芽させたい。発芽に必要な条件を<strong>すべて</strong>選ぼう。',
  '<div class="visual seed-demo"><span>🫘</span><span>→</span><span>🌱</span></div>',
  [['water','💧','水'],['air','💨','空気'],['warm','🌡️','適当な温度'],['light','☀️','強い日光'],['fert','🪴','肥料'],['cold','🧊','冷凍']],
  ['water','air','warm'],'必要な条件は 3 つ','発芽するための3つの条件を考えよう。日光や肥料は発芽に必ず必要ではないよ。',true);return;
 }
 if(id==='air'){
  choiceExperiment(id,'空気と水の実験','密閉した2本の注射器（針なし）を、同じ程度の力で押してみる。体積が10 mLから5 mLまで小さくなるのは、どちら？',
  '<div class="visual piston-demo"><div class="piston-card"><div class="piston" id="pistonAir"><div class="piston-rod"></div><div class="piston-content gas"></div></div><b>空気</b><span id="airValue">10 mL</span></div><div class="piston-card"><div class="piston" id="pistonWater"><div class="piston-rod"></div><div class="piston-content liquid"></div></div><b>水</b><span id="waterValue">10 mL</span></div></div>',
  [['air','💨','空気'],['water','💧','水'],['both','⚗️','両方']],
  'air','空気は5 mLまで縮んだ。数字 5・観察箱の鍵を発見！','水は空気に比べてほとんど縮まないよ。',false,()=>{const shrink=choice==='air'||choice==='both';$('pistonAir').classList.toggle('pressed',shrink);$('airValue').textContent=shrink?'5 mL':'10 mL';});return;
 }
 if(id==='reflect'){
  if(!state.mirror){missingItem(id,'光の反射実験','反射させる鏡が見当たらない。理科準備室の標本棚にある観察箱を調べてみよう。');return;}
  choiceExperiment(id,'光の反射実験','鏡を取り付けた！ 鏡に垂直な線から30度の角度で光を当てたとき、反射する光は垂直な線から何度になる？',
  '<div class="visual reflection-demo"><div class="ray-diagram"><i class="normal-line"></i><div class="mirror-line"></div><div class="incident-ray" aria-hidden="true"></div><div class="reflected-ray" id="reflectedRay"></div><span class="in-angle">30°</span><span class="out-angle" id="outAngle">？</span></div><small>点線は鏡に垂直な線</small></div>',
  [['15','15°',''],['30','30°',''],['60','60°','']],
  '30','反射角30度 → 十の位は 3','入射角と反射角は等しいよ。どちらも鏡に垂直な線から測る。',false,()=>{$('reflectedRay').style.setProperty('--angle',choice+'deg');$('outAngle').textContent=choice+'°';});return;
 }
 if(id==='moon'){
  choiceExperiment(id,'月の観察','太陽は左、地球は中央にある。地球から満月に見えるのは、月がどの位置に来たときかな？',
  '<div class="visual orbit-demo"><div class="orbit-diagram"><span class="sun-orbit" aria-label="太陽">☀️</span><span class="earth-orbit" aria-label="地球">🌍</span><div class="orbit-ring"></div><span class="orbit-moon m1">1</span><span class="orbit-moon m2">2</span><span class="orbit-moon m3">3</span><span class="orbit-moon m4">4</span><small class="sunlight">太陽の光 →</small></div><small>位置関係の模式図（大きさ・距離は実際とは異なる）</small></div>',
  [['1','①','左'],['2','②','上'],['3','③','下'],['4','④','右']],
  '4','満月の位置は 4','太陽の光を受けた月の面が全体に見える位置を考えよう。',false,()=>{document.querySelectorAll('.orbit-moon').forEach(el=>el.classList.toggle('chosen',el.textContent===choice));});return;
 }
 if(id==='sound'){
  choiceExperiment(id,'音と振動の実験','同じ時間の間に、Aは4回、Bは8回振動した。高い音になるのはどちらの振動かな？',
  '<div class="visual vibration-demo"><div><strong>A　4回</strong><div class="wave w4">'+Array.from({length:4},()=>'<i></i>').join('')+'</div></div><div><strong>B　8回</strong><div class="wave w8">'+Array.from({length:8},()=>'<i></i>').join('')+'</div></div><small>同じ長さの時間を表した図</small></div>',
  [['A','A','4回'],['B','B','8回']],
  'B','高い音：8回 → 暗号の数字 8','振動の回数が多いほど周波数が高くなり、音も高くなるよ。');return;
 }
}
function openGate(stage){
 current=['exit','door2','final'][stage];
 if(stage===0&&state.gate1){moveRoom(1);return;}
 if(stage===1&&state.gate2){moveRoom(2);return;}
 if(stage===2&&state.complete){showSuccess();return;}
 const board=[state.board,state.board2,state.board3][stage];
 const target=['理科準備室への扉','観察実験室への扉','学校への出口'][stage];
 const want=['5738','463','5348'][stage],id=current;
 const prerequisites=roomSolved(stage)&&board&&(stage===0||state.gate1)&&(stage!==2||state.gate2&&experiments.every(e=>solved(e.id)));
 if(!prerequisites){const done=roomExperiments(stage).filter(e=>solved(e.id)).length,total=roomExperiments(stage).length;show(target,'暗号錠','<div class="lock-mark">🔐</div><p>この扉には'+want.length+'桁の暗号錠がある。部屋の実験記録と暗号の順番を集めよう。</p><div class="clue">実験 '+done+' / '+total+'　｜　順番の手がかり '+(board?'確認済み':'未確認')+'</div><button class="primary" id="ack">部屋に戻る</button>'+hintButton(id));$('ack').onclick=closeModal;bindHint(id);return;}
 show(target,'暗号錠','<div class="lock-mark">🔐</div><p class="lock-prompt">部屋の実験ノートをもとに、順番の手がかりに従って暗号を入力しよう。</p><div class="codeinput">'+Array.from({length:want.length},(_,i)=>'<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="'+(i+1)+'桁目">').join('')+'</div><button class="primary" id="unlock">鍵を開ける</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton(id));
 const inputs=[...document.querySelectorAll('.codeinput input')];inputs.forEach((el,i)=>{el.oninput=()=>{el.value=el.value.replace(/[^0-9]/g,'').slice(0,1);if(el.value&&i<inputs.length-1)inputs[i+1].focus();};el.onkeydown=e=>{if(e.key==='Backspace'&&!el.value&&i>0)inputs[i-1].focus();if(e.key==='Enter')$('unlock').click();};});
 bindHint(id);$('unlock').onclick=()=>{const code=inputs.map(x=>x.value).join('');if(code!==want){feedback(code.length<want.length?want.length+'桁の数字を入力しよう。':'鍵は開かなかった。実験記録と順番を確認しよう。');return;}
 if(stage===2){state.complete=true;save();render();showSuccess();return;}
 state[stage===0?'gate1':'gate2']=true;save();render();
 show(rooms[stage].name+' クリア！','STAGE CLEAR','<div class="result"><div class="big">🔓</div><h3>'+rooms[stage+1].name+'への扉が開いた！</h3><p>まだ脱出はできない。次の部屋を調べよう。開いた扉から前の部屋にも戻れるよ。</p><button class="primary" id="advance">'+rooms[stage+1].name+'に進む</button><button class="secondary" id="ack">この部屋に残る</button></div>');$('advance').onclick=()=>moveRoom(stage+1);$('ack').onclick=closeModal;
 };
}
function showSuccess(){show('脱出成功！','MISSION COMPLETE','<div class="result"><div class="big">🏅</div><h3>理科室から脱出できた！</h3><p>観察して、考えて、実験して。<br>3つの部屋、14の実験をすべて解き明かしたね。</p><div class="clue">クリアタイム <strong>'+timeString(state.elapsed)+'</strong><br>称号：理科探偵</div><button class="primary" id="again">もう一度遊ぶ</button><button class="secondary" id="ack">閉じる</button></div>');$('again').onclick=()=>resetGame();$('ack').onclick=closeModal;}
function showIntro(){current='intro';show('放課後の理科室','PHILOTÖTS ESCAPE','<div class="start-image" role="img" aria-label="夕日に照らされた理科室"></div><p>放課後、理科室の扉には謎の暗号錠がかかっていた。先生からの挑戦状がどこかに隠されている。理科室・理科準備室・観察実験室の3つの部屋を行き来して、14の実験の手がかりを集めよう。前の部屋に残されたアイテムも必要だよ！</p><div class="start-badges"><span>小学生向け</span><span>3部屋・14実験</span><span>時間制限なし</span></div><button class="primary" id="start">探索を始める</button>');$('start').onclick=()=>{state.started=true;save();last=Date.now();closeModal();};}
function resetGame(){state=defaults();save();last=Date.now();render();showIntro();}
$('close').onclick=closeModal;$('modal').addEventListener('close',()=>{current=null;});$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal();});
$('hotspots').addEventListener('click',e=>{const b=e.target.closest('[data-station]');if(b)openStation(b.dataset.station);else toast('特に変わったところはないみたい。');});
$('help').onclick=()=>{current='help';show('遊び方','探索ガイド','<p>1. 理科室の気になる場所をタップして調べる。<br>2. 実験器具を使い、問題を解く。<br>3. もちものや実験ノートを確認する。<br>4. 各部屋の実験を解いて次の部屋へ。<br>5. 開いた扉から前の部屋に戻り、必要なアイテムを探そう。<br>6. 3つの部屋すべてをクリアすると脱出成功！</p><p>時間制限はないよ。途中結果はこの端末のブラウザに保存されるので、ゆっくり遊ぼう。</p><button class="primary" id="ack">部屋に戻る</button>');$('ack').onclick=closeModal;};
$('reset').onclick=()=>{current='reset';show('最初から遊ぶ？','リセット','<p>いままで集めた手がかりと記録が消えるよ。</p><button class="primary" id="confirm">最初から</button><button class="secondary" id="cancel">キャンセル</button>');$('confirm').onclick=resetGame;$('cancel').onclick=closeModal;};

const explorationHints={board:'教室の中央奥にある大きな緑色の黒板を調べてみよう。',magnet:'右の流し台に赤と青の器具が置かれているね。',cabinet:'左側の大きなガラスの棚を調べてみよう。',water:'実験台の細長いガラスの器具に注目しよう。',balance:'実験台の左右に皿がある器具を見つけよう。',circuit:'実験台の右側にある電池と導線を調べてみよう。',light:'右側の窓に注目しよう。光が差し込んでいるね。',pendulum:'黒板のすぐ右にある細長い棚をよく見てみよう。',exit:'教室の木の扉を調べよう。',drawer1:'左側の標本棚の下にある木の戸を調べてみよう。',board2:'二つの扉の間の壁に掲示板があるね。',filter:'左の実験台のろうととビーカーを調べよう。',micro:'中央にある顕微鏡を調べよう。',solution:'実験台の右側にあるビーカーと食塩を調べよう。',seed:'右の窓辺の植物を観察しよう。',door2:'部屋の右側の扉を調べよう。',box2:'中央の標本棚の小さな箱を調べよう。',back1:'左の扉から理科室へ戻り、左側の棚の下を調べよう。',air:'左の実験台に二つの注射器があるね。',reflect:'中央の光の装置を調べよう。',moon:'右の台にある太陽・地球・月の模型を見つけよう。',sound:'右端の音叉と水の器を調べよう。',board3:'中央の大きな黒板を調べよう。',back2:'左の扉から理科準備室へ戻り、標本棚の小さな箱を調べよう。',final:'右の扉にある最後の暗号錠を調べよう。'};
function nextHint(){
 if(state.room===0){if(solved('filter')&&!state.lens)return 'drawer1';if(state.gate1)return 'exit';return !state.board?'board':!solved('magnet')?'magnet':!state.cabinet?'cabinet':!solved('water')?'water':!solved('balance')?'balance':!solved('circuit')?'circuit':!solved('light')?'light':!solved('pendulum')?'pendulum':'exit';}
 if(state.room===1){if(solved('air')&&!state.mirror)return 'box2';if(state.gate2)return 'door2';return !state.board2?'board2':!solved('filter')?'filter':!state.lens?'back1':!solved('micro')?'micro':!solved('solution')?'solution':!solved('seed')?'seed':'door2';}
 return !state.board3?'board3':!solved('air')?'air':!state.mirror?'back2':!solved('reflect')?'reflect':!solved('moon')?'moon':!solved('sound')?'sound':'final';
}
$('globalHint').onclick=()=>{const next=nextHint();current='hint';show('ヒント','先生からのアドバイス','<p>'+explorationHints[next]+'</p>'+(state.found.includes(next)&&hintTexts[next]?'<p>'+hintTexts[next]+'</p>':'')+'<button class="primary" id="ack">部屋に戻る</button>');$('ack').onclick=closeModal;};
setInterval(()=>{const now=Date.now(),delta=Math.floor((now-last)/1000);if(delta>0){last+=delta*1000;if(state.started&&!state.complete&&!document.hidden){state.elapsed+=delta;$('timer').textContent=timeString(state.elapsed);if(state.elapsed%5===0)save();}}},1000);document.addEventListener('visibilitychange',()=>{last=Date.now();save();});window.addEventListener('pagehide',save);
render();if(!state.started)showIntro();
