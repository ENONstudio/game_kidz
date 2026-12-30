"use strict";
const KEY='philotots-hirameki-v1';
const items=[
 {id:'key',icon:'🔑',name:'小さな鍵',desc:'机の引き出しに合いそうな、小さな真鍮の鍵。',used:'drawer'},
 {id:'mirror',icon:'🪞',name:'手鏡',desc:'箱の中で見つけた手鏡。逆さになった文字を読むのに使えそう。',used:'window'},
 {id:'gear',icon:'⚙',name:'歯車',desc:'時計の秘密の仕掛けから出てきた歯車。扉の機械に取り付けられそう。',used:'doorGear'},
 {id:'crystal',icon:'◆',name:'青い結晶',desc:'本棚の隠し箱から出てきた青い結晶。扉の機械に取り付けられそう。',used:'doorCrystal'}
];
const puzzles=['plant','drawer','box','window','clock','books','door'];
const locations=[
 {id:'clock',name:'壁の時計',rect:[9,10,17,30]},
 {id:'box',name:'机の小箱',rect:[10,48,12,13]},
 {id:'drawer',name:'机の引き出し',rect:[18,61,11,22]},
 {id:'door',name:'出口の扉',rect:[30,9,26,69]},
 {id:'picture',name:'壁の絵',rect:[57.5,19,10,18]},
 {id:'window',name:'窓',rect:[68,5,31,39]},
 {id:'books',name:'本棚',rect:[64,54,34,27]},
 {id:'plant',name:'植木鉢',rect:[82.5,36,15.5,18]}
];
const notes={
 picture:{title:'絵の裏の模様',text:'星：4つの点　月：2つの点　太陽：7つの点'},
 drawer:{title:'引き出しのメモ',text:'小箱は「星 → 月 → 太陽」の順。\n出口の暗号は「時計の短い針 → 青い本の数字 → 星の点の数」。'},
 window:{title:'鏡で読んだ窓の文字',text:'「8:00」'},
 clock:{title:'壁の時計',text:'正しい時刻は8:00。歯車を発見。'},
 books:{title:'本棚の秘密',text:'青い本の数字は9。背の低い本から順に触ると、青い結晶が現れた。'}
};
const initial=()=>({solved:{},found:{},clues:{},doorGear:false,doorCrystal:false,hints:0,elapsed:0,completed:false,bookOrder:[],digits:{box:[0,0,0],door:[0,0,0]},clock:{hour:10,minute:10}});
let state=initial();
try{const parsed=JSON.parse(localStorage.getItem(KEY));if(parsed&&parsed.solved&&parsed.found&&parsed.clues&&parsed.digits&&parsed.clock) state={...initial(),...parsed};}catch{}
let active=null,lastFocus=null,toastTimer=null,clockLast=Date.now(),hintLevel=0,hintTarget=null;
const $=id=>document.getElementById(id);
const orientation=window.matchMedia('(orientation: portrait)');
function updateOrientation(){const portrait=orientation.matches;for(const el of [$('app'),$('overlay')]){el.inert=portrait;if(portrait)el.setAttribute('aria-hidden','true');else el.removeAttribute('aria-hidden');} $('rotateScreen').setAttribute('aria-hidden',String(!portrait));if(portrait && document.activeElement instanceof HTMLElement)document.activeElement.blur();clockLast=Date.now();save();}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const timeFormat=seconds=>{let t=Math.floor(seconds);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600)}
function message(msg,good=false){$('modalMessage').textContent=msg;$('modalMessage').classList.toggle('good',good)}
function mark(id, item){state.solved[id]=true;if(item)state.found[item]=true;save();updateHUD();toast('ひらめき！ '+(item?items.find(x=>x.id===item).name+'を手に入れた':'謎を解明した'));}
function clue(id){if(!state.clues[id]){state.clues[id]=true;save();updateHUD();}}
function updateHUD(){
 const n=puzzles.filter(p=>state.solved[p]).length;
 $('progressText').textContent=n+' / 7';
 $('progressTrack').innerHTML=puzzles.map(p=>'<i class="'+(state.solved[p]?'done':'')+'"></i>').join('');
 $('inventory').innerHTML=items.map((it,i)=>state.found[it.id]?'<button class="slot '+((state.solved[it.used]||state[it.used])?'used':'')+'" data-item="'+it.id+'" aria-label="'+it.name+'"><span class="slot-icon">'+it.icon+'</span><span class="slot-name">'+it.name+'</span></button>':'<div class="slot empty" aria-label="まだ見つけていない道具"><span class="slot-icon">·</span><span class="slot-name">—</span></div>').join('');
 $('inventory').querySelectorAll('button').forEach(b=>b.onclick=()=>open('item:'+b.dataset.item));
 $('timer').textContent=timeFormat(state.elapsed);
 document.querySelectorAll('.hotspot').forEach(b=>b.classList.toggle('solved',!!state.solved[b.dataset.id]));
 $('bottomHint').textContent=state.completed?'脱出成功！ おめでとう。':'気になるところをタップして調べよう';
}
function buildHotspots(){ $('hotspots').innerHTML=locations.map(l=>'<button class="hotspot" data-id="'+l.id+'" style="left:'+l.rect[0]+'%;top:'+l.rect[1]+'%;width:'+l.rect[2]+'%;height:'+l.rect[3]+'%" aria-label="'+l.name+'を調べる"><span class="hotspot-name">'+l.name+'</span></button>').join(''); document.querySelectorAll('.hotspot').forEach(b=>b.onclick=()=>open(b.dataset.id));}
function setModal(kicker,title,html){$('modalKicker').textContent=kicker;$('modalTitle').textContent=title;$('modalBody').innerHTML=html;$('modalBody').scrollTop=0;message('');bindActions();}
function action(label,id,kind=''){return '<button class="action '+kind+'" data-action="'+id+'">'+label+'</button>'}
function flag(text){return '<div class="item-flag">✓ '+text+'</div>'}
function object(icon){return '<div class="object-card"><span class="object-symbol">'+icon+'</span></div>'}
function open(id){
 if($('overlay').hidden)lastFocus=document.activeElement;
 active=id;$('overlay').hidden=false;render();
 if(!orientation.matches)requestAnimationFrame(()=>$('closeBtn').focus({preventScroll:true}));
}
function close(){ $('overlay').hidden=true;active=null;if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true}); }
function digitsUI(key){return '<div class="code-entry" aria-label="3桁の暗号">'+state.digits[key].map((n,i)=>'<div class="digit"><button data-digit="'+key+'" data-index="'+i+'" data-step="1" aria-label="'+(i+1)+'桁目を増やす">＋</button><span id="digit-'+key+'-'+i+'">'+n+'</span><button data-digit="'+key+'" data-index="'+i+'" data-step="-1" aria-label="'+(i+1)+'桁目を減らす">−</button></div>').join('')+'</div>';}
function dots(n){return '<div class="dots">'+Array.from({length:n},()=>'<i></i>').join('')+'</div>'}
function showNotes(){let found=Object.keys(notes).filter(k=>state.clues[k]);return found.length?'<div class="note-list">'+found.map(k=>'<div class="memo"><div class="note-title">'+notes[k].title+'</div>'+notes[k].text+'</div>').join('')+'</div>':'<p class="empty-notes">まだ手がかりがありません。部屋の気になるところを調べよう。</p>';}
const hints=[
 ['plant','鉢のまわりをよく観察しよう。','植木鉢を動かしてみよう。'],
 ['drawer','机の引き出しには鍵穴がある。','植木鉢の下にある小さな鍵で、引き出しを開けよう。'],
 ['box','絵の裏と、引き出しのメモを組み合わせよう。','星・月・太陽の順に、各模様の点の数を入力する。'],
 ['window','普通に読めない文字には、便利な道具がある。','小箱から手に入れた手鏡を窓に使おう。'],
 ['clock','窓に見つけた文字は、何を表している？','窓を手鏡で読んで、時計の短い針と長い針を合わせよう。'],
 ['books','本の数字だけでなく、背にも注目してみよう。','背が低い順に本をタップしよう。'],
 ['door','扉の装置には2つの部品が必要。引き出しのメモももう一度見よう。','歯車と結晶を装着し、時計の短い針・青い本の数字・星の点の数を入力しよう。']
];
function render(){
 const s=state.solved;
 if(active.startsWith('item:')){
  const it=items.find(x=>x.id===active.slice(5));
  setModal('道具',it.name,object(it.icon)+'<p>'+it.desc+'</p>'+((state.solved[it.used]||state[it.used])?flag('使用済み'):''));return;
 }
 switch(active){
 case 'plant':
  setModal('探索','植木鉢',object('🪴')+(s.plant?flag('植木鉢の下に鍵があった。')+'<p>もう何もないようだ。</p>':'<p>大きな葉の植木鉢。持ち上げると何か見つかるかもしれない。</p>'+action('植木鉢を持ち上げる','plant')));break;
 case 'drawer':
  setModal('探索','机の引き出し',s.drawer?flag('引き出しを開けた')+'<div class="memo"><strong>発明家のメモ</strong>小箱は 星 → 月 → 太陽 の順。\n出口の暗号は、\n時計の短い針 → 青い本の数字 → 星の点の数。</div>':object('🗝️')+'<p>引き出しには鍵がかかっている。</p>'+(state.found.key?action('小さな鍵を使う','drawer'):'<div class="memo">鍵穴がある。部屋のどこかに鍵がありそうだ。</div>'));break;
 case 'picture':
  clue('picture');
  setModal('手がかり','絵の裏側','<p>額をそっと裏返すと、3種類の絵と点が描かれていた。</p><div class="poster"><div class="poster-card"><span class="poster-symbol">✦</span>'+dots(4)+'</div><div class="poster-card"><span class="poster-symbol">☽</span>'+dots(2)+'</div><div class="poster-card"><span class="poster-symbol">☀</span>'+dots(7)+'</div></div><p>どこかで、この模様の順番が分かるかもしれない。</p>'+flag('手がかりノートに記録した'));break;
 case 'box':
  setModal('暗号','机の小箱',s.box?flag('小箱を開けた。手鏡を見つけた。')+object('🪞'):'<p>3桁の数字を合わせると小箱が開きそうだ。</p>'+digitsUI('box')+action('小箱を開ける','box'));break;
 case 'window':
  setModal('探索','窓ガラス', '<p>'+(s.window?'手鏡で文字を読むことができた。':'窓ガラスに不思議な文字が書いてある。')+'</p><div class="glass '+(s.window?'revealed':'')+'"><div class="reverse-sign">8:00</div></div>'+(s.window?flag('手がかりノートに記録した'):state.found.mirror?action('手鏡を使って読む','window'):'<p>文字の向きが変だ。何か道具を使えそう。</p>'));break;
 case 'clock': {
 const nums=Array.from({length:12},(_,i)=>{let n=i+1,a=n*Math.PI/6;return '<span class="clock-num" style="--dx:'+Math.round(Math.sin(a)*48)+'px;--dy:'+Math.round(-Math.cos(a)*48)+'px">'+n+'</span>'}).join('');
 setModal('時計の謎','壁の時計',(s.clock?flag('時計の秘密の仕掛けが開いた。歯車を見つけた。'):'<p>時計の針は自由に動かせる。正しい時刻に合わせよう。</p>')+'<div class="clock">'+nums+'<div class="hand hour-hand" id="hourHand"></div><div class="hand" id="minuteHand"></div><div class="clock-pin"></div></div>'+(!s.clock?'<div class="clock-controls"><label>短い針 <select id="hourSelect">'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+(state.clock.hour===i+1?'selected':'')+'>'+(i+1)+'時</option>').join('')+'</select></label><label>長い針 <select id="minuteSelect">'+Array.from({length:12},(_,i)=>'<option value="'+i*5+'" '+(state.clock.minute===i*5?'selected':'')+'>'+String(i*5).padStart(2,'0')+'分</option>').join('')+'</select></label></div>'+action('時刻を合わせる','clock'):''));
 drawClock();break;
 }
 case 'books':{
  const bs=[{id:'blue',n:9,h:124,c:'#507c9a',name:'青い本'},{id:'red',n:5,h:79,c:'#bb684d',name:'赤い本'},{id:'green',n:3,h:52,c:'#78955f',name:'緑の本'},{id:'yellow',n:6,h:100,c:'#c39748',name:'黄色い本'}];
  const order=state.bookOrder;
  setModal('本棚の謎','4冊の本',s.books?flag('隠し箱が開いた。青い結晶を見つけた。')+'<div class="memo">青い本の背には「9」と書かれている。</div>'+object('◆'):'<div class="memo">「数字ではなく、背の低いものから順に」</div><div class="books">'+bs.map(b=>'<button class="book '+(order.includes(b.id)?'selected':'')+'" data-book="'+b.id+'" aria-label="'+b.name+'、数字'+b.n+'" style="--height:'+b.h+'px;--book:'+b.c+'"><strong>'+b.n+'</strong>'+(order.includes(b.id)?'<span class="order">'+(order.indexOf(b.id)+1)+'</span>':'')+'</button>').join('')+'</div><div class="book-order">'+Array.from({length:4},(_,i)=>'<span>'+(order[i]?(bs.find(b=>b.id===order[i]).n):'·')+'</span>').join('')+'</div><div class="row-actions">'+action('やり直す','booksReset','secondary')+action('確かめる','books')+'</div>');break;}
 case 'door':{
 if(state.completed){setModal('脱出成功','ひらめきの部屋から脱出！',finishHTML());break;}
 const ready=state.doorGear&&state.doorCrystal;
 const allInvestigated=puzzles.slice(0,6).every(p=>s[p]);
 setModal('最後の謎','出口の扉','<p>扉の装置に、空いている2つの場所がある。</p><div class="panel"><div class="row-actions">'+(state.doorGear?flag('⚙ 歯車') : state.found.gear?action('⚙ 歯車を装着','gear','secondary'):'<div class="item-flag" style="opacity:.6">⚙ 部品なし</div>')+(state.doorCrystal?flag('◆ 青い結晶') : state.found.crystal?action('◆ 結晶を装着','crystal','secondary'):'<div class="item-flag" style="opacity:.6">◆ 部品なし</div>')+'</div></div>'+(ready?(allInvestigated?'<p>装置が光り始めた。最後の3桁の暗号を入力しよう。</p>'+digitsUI('door')+action('扉を開ける','door','gold'):'<p>装置が光り始めた。まだ解明していない仕掛けを探そう。</p>'):'<p>2つの部品を集めて装着すると、暗号装置が使えるようだ。</p>'));break;}
 case 'notes':
  setModal('記録','手がかりノート',showNotes());break;
 case 'hint':{
  const h=hints.find(h=>!s[h[0]]);
  if(!h){setModal('ヒント','すべての謎を解明した！','<p>見事に脱出できました。</p>');break;}
  if(hintTarget!==h[0]){hintTarget=h[0];hintLevel=0;}
  setModal('ひらめきのサポート','次の手がかり', '<p>'+h[1]+'</p>'+(hintLevel>0?'<div class="memo">'+h[2]+'</div>':action('もう少しヒントを見る','moreHint','secondary'))+'<p style="font-size:12px;color:#78877d;margin-top:12px">使ったヒント：'+state.hints+'回</p>');break;}
 case 'menu':
  setModal('ゲームメニュー','遊び方と設定','<p>部屋の気になる場所をタップ。道具を見つけ、暗号や仕掛けを解いて出口を開けよう。時間制限はありません。</p><p>進み具合はこの端末に自動保存されます。</p>'+action('探索のガイドを表示','guide','secondary')+action('最初からやり直す','reset','secondary'));break;
 case 'reset':
  setModal('確認','最初からやり直す？','<p>現在の道具や記録は消去されます。</p>'+action('やり直す','confirmReset','gold')+action('キャンセル','cancelReset','secondary'));break;
 case 'finish':
  setModal('脱出成功','ひらめきの部屋から脱出！',finishHTML());break;
 }
}
function finishHTML(){return '<div class="finish"><div class="object-symbol">🏆</div><h2>脱出成功！</h2><p>ひらめきの力で、7つの謎を解き明かしました。</p><div class="finish-summary"><div><small>クリアタイム</small><strong>'+timeFormat(state.elapsed)+'</strong></div><div><small>使ったヒント</small><strong>'+state.hints+'回</strong></div></div>'+action('部屋に戻る','close','secondary')+action('もう一度遊ぶ','reset','gold')+'</div>'}
function drawClock(){const h=$('hourHand'),m=$('minuteHand');if(h)h.style.transform='translateX(-50%) rotate('+(state.clock.hour%12*30+state.clock.minute/2)+'deg)';if(m)m.style.transform='translateX(-50%) rotate('+state.clock.minute*6+'deg)';}
function bindActions(){
 document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>doAction(b.dataset.action));
 document.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>{let key=b.dataset.digit,i=+b.dataset.index;state.digits[key][i]=(state.digits[key][i]+(+b.dataset.step)+10)%10;$('digit-'+key+'-'+i).textContent=state.digits[key][i];message('');save();});
 document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>{let id=b.dataset.book;if(state.bookOrder.includes(id)){state.bookOrder=state.bookOrder.filter(x=>x!==id)}else if(state.bookOrder.length<4){state.bookOrder.push(id)}save();render();});
 if($('hourSelect'))$('hourSelect').onchange=e=>{state.clock.hour=+e.target.value;drawClock();save();message('')};
 if($('minuteSelect'))$('minuteSelect').onchange=e=>{state.clock.minute=+e.target.value;drawClock();save();message('')};
}
function doAction(a){
 switch(a){
 case 'plant':if(!state.solved.plant){mark('plant','key');render();}break;
 case 'drawer':if(state.found.key){clue('drawer');mark('drawer');render()}break;
 case 'box':if(state.digits.box.join('')==='427'){mark('box','mirror');render()}else message('カチッ……違うみたいだ。絵とメモを見直そう。');break;
 case 'window':if(state.found.mirror){clue('window');mark('window');render()}break;
 case 'clock':if(state.clock.hour===8 && state.clock.minute===0){clue('clock');mark('clock','gear');render()}else message('時計は動かない。別の時刻を試してみよう。');break;
 case 'booksReset':state.bookOrder=[];save();render();break;
 case 'books':if(state.bookOrder.join(',')==='green,red,yellow,blue'){clue('books');mark('books','crystal');render()}else{state.bookOrder=[];save();render();message('順番が違うようだ。本の背の高さに注目してみよう。')}break;
 case 'gear':if(state.found.gear){state.doorGear=true;save();updateHUD();render();}break;
 case 'crystal':if(state.found.crystal){state.doorCrystal=true;save();updateHUD();render();}break;
 case 'door':if(state.doorGear&&state.doorCrystal&&puzzles.slice(0,6).every(p=>state.solved[p])&&state.digits.door.join('')==='894'){mark('door');state.completed=true;save();updateHUD();open('finish')}else message('まだ扉は開かない。メモの暗号を見直そう。');break;
 case 'moreHint':if(hintLevel===0){hintLevel=1;state.hints++;save();render()}break;
 case 'guide':close();document.querySelectorAll('.hotspot').forEach(b=>{b.classList.add('guide');b.style.borderColor='#ffdf8c';b.style.background='#fbe4a71a';});toast('光っているところをタップ！');setTimeout(()=>document.querySelectorAll('.hotspot').forEach(b=>{b.style.borderColor='';b.style.background='';b.classList.remove('guide')}),4000);break;
 case 'reset':open('reset');break;
 case 'cancelReset':open('menu');break;
 case 'confirmReset':state=initial();clockLast=Date.now();hintLevel=0;hintTarget=null;save();updateHUD();close();toast('新しい探索を始めよう。');break;
 case 'close':close();break;
 }
}
$('closeBtn').onclick=close;
$('overlay').addEventListener('click',e=>{if(e.target===$('overlay'))close()});
document.addEventListener('keydown',e=>{if(orientation.matches)return;if(e.key==='Escape'&&!$('overlay').hidden)close();if(e.key==='Tab'&&!$('overlay').hidden){let xs=$('overlay').querySelectorAll('button:not(:disabled),select,input,[tabindex="0"]');let first=xs[0],last=xs[xs.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
$('notesBtn').onclick=()=>open('notes');
$('hintBtn').onclick=()=>{const h=hints.find(x=>!state.solved[x[0]]);if(h&&hintTarget!==h[0]){state.hints++;save();}open('hint')};
$('menuBtn').onclick=()=>open('menu');
$('fullscreenBtn').onclick=async()=>{
 try{if(document.fullscreenElement){await document.exitFullscreen();return}if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();return}}catch{}
 toast('横向きで画面いっぱいに表示します。ブラウザのバーを隠すには、ホーム画面に追加して開く方法もあります。');
};
const img=$('roomImage');function imageReady(){if(img.naturalWidth)img.classList.add('loaded');}img.addEventListener('load',imageReady);if(img.complete)imageReady();
buildHotspots();updateHUD();updateOrientation();
if(orientation.addEventListener)orientation.addEventListener('change',updateOrientation);else orientation.addListener(updateOrientation);
setInterval(()=>{let now=Date.now(),d=(now-clockLast)/1000;clockLast=now;if(!document.hidden&&!orientation.matches&&!state.completed){state.elapsed+=Math.min(d,2);$('timer').textContent=timeFormat(state.elapsed);if(Math.floor(state.elapsed)%5===0)save()}},1000);
document.addEventListener('visibilitychange',()=>{clockLast=Date.now();save()});
window.addEventListener('pagehide',save);
if(state.completed)setTimeout(()=>open('finish'),150);
