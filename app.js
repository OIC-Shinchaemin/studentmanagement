const el = id => document.getElementById(id);
const make = (tag, text) => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};
function buttons(parent, labels, active, choose) {
  parent.replaceChildren(...labels.map((label,i)=>{
    const button = make('button',label);
    button.setAttribute('aria-pressed',i===active);
    button.onclick = () => {
      choose(i);
      parent.children[i].focus({preventScroll:true});
    };
    return button;
  }));
}
function radar(stats) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 330 220');
  function point(i,r){
    const a = i*2*Math.PI/stats.length;
    return [165+r*Math.sin(a),111-r*Math.cos(a)];
  }
  function polygon(r,fill) {
    const p = document.createElementNS(svg.namespaceURI,'polygon');
    p.setAttribute('points',stats.map((s,i)=>point(i,r ?? s[1]*.69)).join(' '));
    p.setAttribute('stroke',r?'#90bdb0':'#15755c');
    p.setAttribute('fill',fill);
    svg.append(p);
  }
  for(let i=1;i<=5;i++) polygon(i*13.8,'none');
  polygon(null,'#50ceb588');
  stats.forEach(([name,value],i)=>{
    const t=document.createElementNS(svg.namespaceURI,'text');
    const [x,y]=point(i,93);
    t.setAttribute('x',x);
    t.setAttribute('y',y+5);
    t.setAttribute('text-anchor','middle');
    t.textContent=name+' '+value;
    svg.append(t);
  });
  el('stats').append(svg);
}
function flip(){
  const show = el('stats').hidden;
  el('stats').hidden=!show;
  el('front').hidden=show;
  el('flip').textContent=show?'↩ プロフィール':'◇ チャート';
  el('flip').setAttribute('aria-expanded',show);
}
el('flip').onclick=flip;
let lastTap=-Infinity;
el('room').onclick=()=>{
  const now=performance.now();
  if(now-lastTap<400){flip();lastTap=-Infinity;}
  else lastTap=now;
};
async function start(){
  const data=await loadDashboard();
  el('level').textContent='Lv. '+data.level;
  el('student').textContent=data.name;
  el('course').textContent=data.course+'・'+data.year+'年生';
  if(data.demo) document.title+='（プレビュー版）';
  const bars=data.stats.map(([name,value],i)=>{
    const label=make('label',name);
    const bar=make('progress','');
    bar.max=100;
    bar.value=0;
    bar.style.setProperty('--fill',['#609eff','#fa86ab','#ffc546','#51d5ad','#ae8cf7'][i]);
    const count=make('b',0);
    label.append(count,bar);
    el('bars').append(label);
    return {bar,count,value};
  });
  const previewMotion=new URLSearchParams(location.search).get('motion')==='on';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotion(){
    document.documentElement.classList.toggle('animated',previewMotion || !reduced.matches);
  }
  syncMotion();
  reduced.addEventListener('change',syncMotion);
  const started=performance.now();
  function fillStats(now){
    const t=reduced.matches && !previewMotion ? 1 : Math.min(1,Math.max(0,(now-started)/1300));
    const fraction=1-(1-t)**3;
    for(const {bar,count,value} of bars){
      bar.value=value*fraction;
      count.textContent=Math.round(bar.value);
    }
    if(t<1) requestAnimationFrame(fillStats);
  }
  fillStats(started);
  radar(data.stats);
  let day=(new Date().getDay()+6)%7;
  if(day>4) day=0;
  const list=el('list');
  function row(id,label,detail,lesson){
    const item=make('div','');
    item.className='row';
    item.style.setProperty('--color',['#61b6a6','#ff9f8c','#a397ec'][id%3]);
    if(lesson){
      const period=make('strong',lesson.period+'限');
      period.append(make('small',lesson.time));
      const title=make('div','');
      const rooms=detail.split('／');
      const names=label.split('／');
      names.forEach((name,i)=>{
        const line=make('b',name);
        line.append(make('span',names.length===1 ? detail : rooms[i]));
        title.append(line);
      });
      item.classList.add('lesson');
      item.append(period,title);
    }else{
      const title=make('b',label);
      title.prepend(make('small',data.subjects[id].name));
      item.append(title,make('span',detail));
    }
    list.append(item);
  }
  function schedule(i){
    day=i;
    buttons(el('days'),['月','火','水','木','金'],day,schedule);
    list.replaceChildren();
    data.week[day].forEach(lesson=>{
      if(lesson.track && lesson.track!==el('track').value) return;
      row(lesson.period-1,lesson.name,lesson.room,lesson);
    });
    if(!list.childElementCount) list.textContent='この日は授業がありません。';
  }
  function bot(){
    list.append(make('b','ふたばと一緒に勉強しよう'),make('p','質問例を選んでみよう。デモのため、AIへの送信や会話の保存は行いません。'));
    const answer=make('div','');
    for(const [q,a] of [['どの課題から始めよう？','締め切りが一番近い課題を選んで、まずは15分だけ取り組んでみよう。'],['ジャンプの実装方法は？','ジャンプの瞬間に上向きの初速度を与えて、毎フレーム、重力加速度と経過時間を使って縦方向の速度を更新しよう。']]){
      const button=make('button',q);
      button.onclick=()=>answer.replaceChildren(make('p',q),make('p',a));
      list.append(button);
    }
    list.append(answer);
  }
  function tab(i){
    buttons(document.querySelector('nav'),['時間割','出席率','課題','AIチャット'],i,tab);
    el('days').replaceChildren();
    list.replaceChildren();
    el('term').hidden=i!==0;
    if(i===0) schedule(day);
    if(i===1) list.append(make('p','出席率は学校のデータとの連携後に表示されます。'));
    if(i===2) data.tasks.forEach(task=>row(...task));
    if(i===3) bot();
  }
  el('track').onchange=()=>schedule(day);
  tab(0);
}
start().catch(()=>{el('list').textContent='読み込みに失敗しました。ページを再読み込みしてください。';});
const shop=el('shop');
el('openShop').onclick=()=>{
  const icon=el('openShop').getBoundingClientRect();
  shop.showModal();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box=shop.getBoundingClientRect();
  const dx=icon.left+icon.width/2-box.left-box.width/2;
  const dy=icon.top+icon.height/2-box.top-box.height/2;
  shop.animate([
    {transform:'translate('+dx+'px,'+dy+'px) scale(.12)',opacity:.4},
    {transform:'scale(1)',opacity:1}
  ],{duration:320,easing:'cubic-bezier(.22,.85,.32,1.1)'});
};
shop.onclick=e=>{
  if(e.target!==shop) return;
  const r=shop.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) shop.close();
};
