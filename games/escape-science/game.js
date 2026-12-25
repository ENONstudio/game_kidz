'use strict';
const $=id=>document.getElementById(id);
const key='philotots.science.escape.v1';
const experiments=[
{id:'magnet',title:'磁石',label:'磁石',icon:'🧲',note:'引きつける物を調べる',done:'道具棚の鍵を発見',x:86,y:60},
{id:'circuit',title:'電気回路',label:'回路',icon:'💡',note:'豆電球を光らせる',done:'ライトを発見',x:65,y:73},
{id:'water',title:'水の体積',label:'メスシリンダー',icon:'💧',note:'石の体積を測る',done:'石の体積：25 mL',digit:'5',x:40,y:69},
{id:'balance',title:'てんびん',label:'てんびん',icon:'⚖️',note:'おもりで重さを測る',done:'石の重さ：57 g',digit:'7',x:54,y:55},
{id:'light',title:'光と影',label:'光の実験',icon:'🔦',note:'影の大きさを調べる',done:'近づけると影が大きくなる',digit:'3',x:88,y:22},
{id:'pendulum',title:'振り子',label:'振り子',icon:'⏱️',note:'長さと振れる速さ',done:'いちばん短い振り子：8回',digit:'8',x:57,y:31}
];
const stations=[
{id:'board',label:'黒板',area:[23,20,29,29],photo:[30,33]},
{id:'cabinet',label:'左のガラス棚',area:[0,5,22,63],photo:[4,38]},
{id:'pendulum',label:'黒板の右の細長い棚',area:[52.5,19,9,34],photo:[61,32]},
{id:'exit',label:'木の扉',area:[62,8,20,58],photo:[82,42]},
{id:'light',label:'右の窓',area:[83,0,17,52],photo:[100,20]},
{id:'magnet',label:'流し台の赤青の器具',area:[80,53,20,16],photo:[100,63]},
{id:'water',label:'実験台のガラス器具',area:[25,44,20.5,30],photo:[36,63]},
{id:'balance',label:'実験台のてんびん',area:[46,51,15,15],photo:[56,54]},
{id:'circuit',label:'実験台の電池と導線',area:[49,66,17,12],photo:[68,78]}
];
const defaults=()=>({version:1,started:false,solved:[],found:[],cabinet:false,board:false,complete:false,elapsed:0});
let state=defaults();
try{const d=JSON.parse(localStorage.getItem(key));if(d&&d.version===1&&Array.isArray(d.solved))state={...defaults(),...d,solved:d.solved.filter(v=>experiments.some(e=>e.id===v))};}catch{}
state.found=Array.isArray(state.found)?state.found.filter(id=>experiments.some(e=>e.id===id)):[];
state.found=[...new Set([...state.found,...state.solved])];
let current=null,selection=new Set(),choice=null,toastTimer;
let last=Date.now();
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const solved=id=>state.solved.includes(id);
const timeString=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function finishPuzzle(id){if(!solved(id)){state.solved.push(id);save();render();toast('実験成功！ノートに記録したよ。');}}
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500);}
function render(){
 $('timer').textContent=timeString(state.elapsed);
 $('pips').innerHTML=experiments.map(e=>'<i class="pip '+(solved(e.id)?'done':'')+'"></i>').join('');
 $('progressText').textContent=state.solved.length+' / 6';
 $('statusText').textContent=state.complete?'脱出成功！':state.solved.length===6?'すべての実験が完了。出口を調べよう。':'理科室を調べよう';
 // The regions correspond to actual objects in the room illustration. No visual labels.
 if(!$('hotspots').children.length)$('hotspots').innerHTML=stations.map(s=>{const [l,t,w,h]=s.area;return '<button type="button" class="scene-target" aria-label="'+s.label+'を調べる" data-station="'+s.id+'" style="left:'+l+'%;top:'+t+'%;width:'+w+'%;height:'+h+'%"></button>';}).join('');
 const discovered=experiments.filter(e=>state.found.includes(e.id)||solved(e.id));
 $('notes').innerHTML=discovered.map(e=>'<div class="note-row '+(solved(e.id)?'done':'')+'"><span class="note-symbol">'+e.icon+'</span><div><strong>'+e.title+'</strong><small>'+(solved(e.id)?e.done:e.note)+'</small></div><span class="note-number">'+(solved(e.id)?(e.digit||'✓'):'–')+'</span></div>').join('')+(discovered.length<experiments.length?'<div class="note-row undiscovered"><span class="note-symbol">？</span><div><strong>未発見の実験</strong><small>理科室を探索しよう</small></div><span class="note-number">'+(experiments.length-discovered.length)+'件</span></div>':'');
 $('orderNote').innerHTML=state.board?'黒板のメモ：<strong>水の体積 → てんびん → 光と影 → 振り子</strong>':'まだ手がかりは見つかっていない。';
 const items=[];
 if(solved('magnet'))items.push({icon:'🔑',label:state.cabinet?'棚の鍵（使用済）':'道具棚の鍵',desc:'磁石の実験で見つけた鍵。道具棚を開けられる。'});
 if(solved('circuit'))items.push({icon:'🔦',label:'ライト',desc:'回路の実験で見つけたライト。光と影の実験に使える。'});
 if(state.cabinet)items.push({icon:'🪨',label:'小さな石',desc:'道具棚に入っていた石。体積と重さを測ってみよう。'});
 if(state.solved.length===6)items.push({icon:'📒',label:'実験ノート',desc:'すべての実験結果がそろった。黒板の順に数字を並べよう。'});
 $('inventoryCount').textContent=items.length+' 個';
 $('items').innerHTML=items.map((i,n)=>'<button class="item filled" data-item="'+n+'"><span class="item-emoji">'+i.icon+'</span>'+i.label+'</button>').join('')+Array.from({length:5-items.length},()=>'<div class="item empty" aria-hidden="true">＋</div>').join('');
 document.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>openInfo(items[+b.dataset.item].label,items[+b.dataset.item].desc,items[+b.dataset.item].icon));
}
function show(title,kicker,body){
 const station=stations.find(s=>s.id===current), inspection=!!station&&kicker!=='MISSION COMPLETE';
 const m=$('modal');m.dataset.inspection=String(inspection);
 $('close').textContent=inspection?'戻る':'×';$('close').setAttribute('aria-label',inspection?'理科室に戻る':'閉じる');
 $('modalTitle').textContent=title;$('modalKicker').textContent=kicker;
 const closeup=inspection?'<div class="detail-photo" role="img" aria-label="'+station.label+'の拡大画像" style="--detail-x:'+station.photo[0]+'%;--detail-y:'+station.photo[1]+'%"></div>':'';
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
exit:'4つの数字が記録された実験ノートと、黒板に書かれた順番を見直そう。'
};
function hintButton(id){return '<button class="secondary" id="localHint">💡 ヒント</button><div class="hintline" id="hintline" hidden></div>';}
function bindHint(id){$('localHint').onclick=()=>{$('hintline').hidden=false;$('hintline').textContent=hintTexts[id];};}
function feedback(msg,good=false){const f=$('feedback');if(f){f.textContent=msg;f.className='feedback '+(good?'good':'bad');}}
function resultBox(id,details){const e=experiments.find(e=>e.id===id);return '<div class="clue">✓ 実験成功！<br><strong>'+details+'</strong></div><p>'+e.done+'。実験ノートに記録しておいたよ。</p><button class="primary" id="done">理科室に戻る</button>';}
function report(id,details){finishPuzzle(id);show(experiments.find(e=>e.id===id).title,'実験結果',resultBox(id,details));$('done').onclick=closeModal;}
function selectBtns(items,multi=false){return '<div class="option-grid">'+items.map(([value,emoji,label])=>'<button class="option big" data-choice="'+value+'"><span class="obj">'+emoji+'</span>'+label+'</button>').join('')+'</div>';}
function bindChoices(multi=false,callback=()=>{}){document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{const v=b.dataset.choice;if(multi){if(selection.has(v))selection.delete(v);else selection.add(v);b.classList.toggle('active',selection.has(v));b.setAttribute('aria-pressed',selection.has(v));}else{choice=v;document.querySelectorAll('[data-choice]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b);});}callback();});}
function openStation(id){current=id;selection=new Set();choice=null;if(!state.started){state.started=true;save();}if(experiments.some(e=>e.id===id)&&!state.found.includes(id)){state.found.push(id);save();render();}
 if(id==='board'){
   state.board=true;save();render();show('黒板','手がかり','<div class="visual" style="background:#2f5143;color:#f4efcd;text-align:center;border:8px solid #a48c59;box-shadow:inset 0 0 18px #193b2e"><p style="font-size:17px;margin-top:0">最後の暗号は実験結果の数字。<br>次の順番に並べよう。</p><div style="font-size:19px;font-weight:800;line-height:2.1">💧 水の体積<br>⚖️ てんびん<br>🔦 光と影<br>⏱️ 振り子</div><p style="font-size:13px">先生からの挑戦状</p></div><button class="primary" id="ack">ノートに書いて戻る</button>');$('ack').onclick=closeModal;return;
 }
 if(id==='cabinet'){
   if(state.cabinet){show('道具棚','探索','<div class="lock-mark">🪨</div><p>棚は開いている。中にあった石を使って、実験台の器具を調べてみよう。</p><button class="primary" id="ack">理科室に戻る</button>');$('ack').onclick=closeModal;return;}
   show('道具棚','探索','<div class="lock-mark">🔒</div><p>棚には鍵がかかっている。中には石や実験用のおもりが見える。</p>'+(solved('magnet')?'<button class="primary" id="useKey">🔑 道具棚の鍵を使う</button>':'<p class="clue">まずは鍵を探そう。</p>')+hintButton(id));bindHint(id);
   if(solved('magnet'))$('useKey').onclick=()=>{state.cabinet=true;save();render();toast('道具棚を開けて小さな石を手に入れた！');openStation('cabinet');};return;
 }
 if(id==='exit'){openExit();return;}
 if(solved(id)){const e=experiments.find(e=>e.id===id);show(e.title,'実験結果',resultBox(id,e.digit?'暗号の数字：'+e.digit:(id==='magnet'?'道具棚の鍵':'ライト')));$('done').onclick=closeModal;return;}
 if((id==='water'||id==='balance')&&!state.cabinet){show(experiments.find(e=>e.id===id).title,'まだ実験できない','<div class="lock-mark">🔒</div><p>実験に必要な石が道具棚に入っている。先に棚を開けよう。</p><button class="primary" id="ack">理科室に戻る</button>');$('ack').onclick=closeModal;return;}
 if(id==='light'&&!solved('circuit')){show('光と影','まだ実験できない','<div class="lock-mark">🔦</div><p>光を当てるためのライトが必要だ。電気回路の実験台を調べてみよう。</p><button class="primary" id="ack">理科室に戻る</button>');$('ack').onclick=closeModal;return;}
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
function openExit(){current='exit';if(state.complete){showSuccess();return;}if(state.solved.length!==6||!state.board){show('理科室の出口','脱出への扉','<div class="lock-mark">🔐</div><p>出口には4桁の暗号錠がある。先生の挑戦状に従って、実験結果をすべて集めよう。</p><div class="clue">実験 '+state.solved.length+' / 6　｜　黒板 '+(state.board?'確認済み':'未確認')+'</div><button class="primary" id="ack">理科室に戻る</button>'+hintButton('exit'));$('ack').onclick=closeModal;bindHint('exit');return;}
 show('理科室の出口','最後の暗号','<div class="lock-mark">🔐</div><p class="lock-prompt">黒板に書かれていた順番で、実験ノートに記録された4つの数字を入力しよう。</p><div class="codeinput">'+Array.from({length:4},(_,i)=>'<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="'+(i+1)+'桁目">').join('')+'</div><button class="primary" id="unlock">鍵を開ける</button><div class="feedback" id="feedback" aria-live="polite"></div>'+hintButton('exit'));const inputs=[...document.querySelectorAll('.codeinput input')];inputs.forEach((el,i)=>{el.oninput=()=>{el.value=el.value.replace(/[^0-9]/g,'').slice(0,1);if(el.value&&i<3)inputs[i+1].focus();};el.onkeydown=e=>{if(e.key==='Backspace'&&!el.value&&i>0)inputs[i-1].focus();if(e.key==='Enter')$('unlock').click();};});bindHint('exit');$('unlock').onclick=()=>{const code=inputs.map(x=>x.value).join('');if(code==='5738'){state.complete=true;save();render();showSuccess();}else feedback(code.length<4?'4桁の数字を入力しよう。':'鍵は開かなかった。数字と順番を確認しよう。');};
}
function showSuccess(){show('脱出成功！','MISSION COMPLETE','<div class="result"><div class="big">🏅</div><h3>理科室から脱出できた！</h3><p>観察して、考えて、実験して。<br>6つの謎をすべて解き明かしたね。</p><div class="clue">クリアタイム <strong>'+timeString(state.elapsed)+'</strong><br>称号：理科探偵</div><button class="primary" id="again">もう一度遊ぶ</button><button class="secondary" id="ack">閉じる</button></div>');$('again').onclick=()=>resetGame();$('ack').onclick=closeModal;}
function showIntro(){current='intro';show('放課後の理科室','PHILOTÖTS ESCAPE','<div class="start-image" role="img" aria-label="夕日に照らされた理科室"></div><p>放課後、理科室の扉には謎の暗号錠がかかっていた。先生からの挑戦状がどこかに隠されている。理科室の画像を直接タップし、6つの実験の手がかりを集めて脱出しよう！</p><div class="start-badges"><span>小学生向け</span><span>実験は6つ</span><span>時間制限なし</span></div><button class="primary" id="start">探索を始める</button>');$('start').onclick=()=>{state.started=true;save();last=Date.now();closeModal();};}
function resetGame(){state=defaults();save();last=Date.now();render();showIntro();}
$('close').onclick=closeModal;$('modal').addEventListener('close',()=>{current=null;});$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal();});
$('hotspots').addEventListener('click',e=>{const b=e.target.closest('[data-station]');if(b)openStation(b.dataset.station);else toast('特に変わったところはないみたい。');});
$('help').onclick=()=>{current='help';show('遊び方','探索ガイド','<p>1. 理科室の気になる場所をタップして調べる。<br>2. 実験器具を使い、問題を解く。<br>3. もちものや実験ノートを確認する。<br>4. 6つの実験を終え、集めた手がかりを使って出口の暗号錠を開ける。</p><p>時間制限はないよ。途中結果はこの端末のブラウザに保存されるので、ゆっくり遊ぼう。</p><button class="primary" id="ack">理科室に戻る</button>');$('ack').onclick=closeModal;};
$('reset').onclick=()=>{current='reset';show('最初から遊ぶ？','リセット','<p>いままで集めた手がかりと記録が消えるよ。</p><button class="primary" id="confirm">最初から</button><button class="secondary" id="cancel">キャンセル</button>');$('confirm').onclick=resetGame;$('cancel').onclick=closeModal;};
const explorationHints={board:'教室の中央奥にある大きな緑色の黒板を調べてみよう。',magnet:'右の流し台に赤と青の器具が置かれているね。',cabinet:'左側の大きなガラスの棚を調べてみよう。',water:'実験台の細長いガラスの器具に注目しよう。',balance:'実験台の左右に皿がある器具を見つけよう。',circuit:'実験台の右側にある電池と導線を調べてみよう。',light:'右側の窓に注目しよう。光が差し込んでいるね。',pendulum:'黒板のすぐ右にある細長い棚をよく見てみよう。',exit:'教室の木の扉を調べよう。'};
$('globalHint').onclick=()=>{const next=!state.board?'board':!solved('magnet')?'magnet':!state.cabinet?'cabinet':!solved('water')?'water':!solved('balance')?'balance':!solved('circuit')?'circuit':!solved('light')?'light':!solved('pendulum')?'pendulum':'exit';current='hint';show('ヒント','先生からのアドバイス','<p>'+explorationHints[next]+'</p>'+(state.found.includes(next)||state.board&&next==='exit'?'<p>'+hintTexts[next]+'</p>':'')+'<button class="primary" id="ack">理科室に戻る</button>');$('ack').onclick=closeModal;};
setInterval(()=>{const now=Date.now(),delta=Math.floor((now-last)/1000);if(delta>0){last+=delta*1000;if(state.started&&!state.complete&&!document.hidden){state.elapsed+=delta;$('timer').textContent=timeString(state.elapsed);if(state.elapsed%5===0)save();}}},1000);document.addEventListener('visibilitychange',()=>{last=Date.now();save();});window.addEventListener('pagehide',save);
render();if(!state.started)showIntro();
