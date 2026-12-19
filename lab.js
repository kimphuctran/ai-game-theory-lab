'use strict';
const el=id=>document.getElementById(id);
const inputs=[
  ['n','Institutions',2,12,1,2],['delta','Coordination cost δ',0,1,.01,0],
  ['theta','Benefit weight θ',.25,4,.25,1],['c','Effort cost c',.25,4,.25,1],
  ['A','Productivity A',.25,4,.25,1],['d','Baseline d',.25,4,.25,1]
];
const rewards=[['g','Credit per contributor g',0,2,.05,0],['m','Bonus for both m',0,3,.05,0]];
const rowValues=[0,.05,.2,1], policies=[['Original game',0,0],['Matching bonus',.4,1.2],['Credit for each contributor',1.25,0],['Indifference',1,0]];
const values={};
let chosen='FF', current, game;
function sliders(name,spec){
  spec.forEach(([key,title,min,max,step,v])=>{
    values[key]=v;
    let label=document.createElement('label');
    label.htmlFor=key;
    label.innerHTML='<span class="line"><span>'+title+'</span><output id="out-'+key+'" for="'+key+'"></output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" id="'+key+'">';
    el(name).append(label);
    el(key).oninput=()=>{values[key]=Number(el(key).value);refresh()};
  });
}
function preset(name,text,fn){
  const btn=document.createElement('button');
  btn.textContent=text;btn.onclick=fn;el(name).append(btn);
}
function pickRow(delta){
  for(const [key,,,,,v] of inputs)values[key]=v;
  values.delta=delta;refresh();
}
function choosePolicy(g,m){
  values.g=g;values.m=m;chosen=g>1?'CC':'FF';refresh();
}
sliders('controls',inputs);sliders('incentives',rewards);
rowValues.forEach(v=>preset('rows','δ '+v.toFixed(2),()=>pickRow(v)));
policies.forEach(([label,g,m])=>preset('policies',label,()=>choosePolicy(g,m)));
el('reset').onclick=()=>pickRow(0);el('reset2').onclick=()=>choosePolicy(0,0);
const run=delta=>Games.invest(values.n,values.theta,values.c,values.A,values.d,delta);
const fmt=(x,k=3)=>Number(x).toFixed(k);
const decimal=v=>String(Number(v.toFixed(3)));
const profileLabels={CC:'Both coordinate',CF:'Only A coordinates',FC:'Only B coordinates',FF:'Both work independently'};
function draw(){
  const svg=el('plot'),w=svg.clientWidth,h=svg.clientHeight;
  if(!w||!h)return;
  const x=v=>42+(w-62)*v;
  const rows=Array.from({length:101},(_,i)=>run(i/100));
  const top=rows[0].planner.total;
  const scale=10**Math.floor(Math.log10(top));
  const cap=scale*Math.ceil(top/scale*2)/2;
  const y=v=>h-28-(h-48)*v/cap;
  const line=(x,y,x2,y2,stroke='#d9e3e1',extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" '+extra+'/>';
  const text=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="#506776" font-size="12" text-anchor="'+anchor+'">'+s+'</text>';
  let drawing='<title>Contribution falls as the cost of coordination grows. The higher curve shows the joint optimum.</title>';
  for(let i=0;i<5;i++){
    let t=i/4;
    drawing+=line(x(0),y(t*cap),x(1),y(t*cap))+text(x(0)-7,y(t*cap)+4,decimal(t*cap),'end')+text(x(t),h-7,decimal(t));
  }
  const pts=rows.map((r,i)=>[x(i/100),y(r.planner.total),y(r.nash.total)]);
  const path=k=>pts.map(p=>p[0]+','+p[k]);
  drawing+='<polygon fill="#e1f1ec" points="'+path(1).concat(path(2).reverse()).join(' ')+'"/>';
  const at=x(values.delta);
  drawing+=line(at,12,at,y(0),'#6b8985','stroke-dasharray="3 4"');
  for(const [k,col] of [[1,'#00675e'],[2,'#aa4c21']]){
    let v=k===1?current.planner.total:current.nash.total;
    drawing+='<polyline stroke="'+col+'" fill="none" stroke-width="2.8" '+(k===2?'stroke-dasharray="7 4"':'')+' points="'+path(k).join(' ')+'"/>';
    drawing+='<circle cx="'+at+'" cy="'+y(v)+'" r="5" stroke="white" stroke-width="2" fill="'+col+'"/>';
  }
  svg.innerHTML=drawing;
  svg.setAttribute('aria-label','Total contribution at cost '+values.delta+' is '+fmt(current.nash.total)+' under Nash and '+fmt(current.planner.total)+' at the joint optimum.');
}
el('plot').onclick=e=>{
  let box=el('plot').getBoundingClientRect();
  values.delta=Math.max(0,Math.min(1,Math.round(100*(e.clientX-box.left-42)/(box.width-62))/100));refresh();
};
function investment(){
  current=run(values.delta);
  const a=current.nash,b=current.planner;
  el('xn').textContent=fmt(a.total);el('xp').textContent=fmt(b.total);
  el('gain').textContent='+'+fmt(100*(b.welfare/a.welfare-1),1)+'%';
  el('take').innerHTML='Each institution contributes <b>'+fmt(a.perAgent)+'</b> units on its own. A joint plan calls for <b>'+fmt(b.perAgent)+'</b> each, because everyone benefits from the extra work.';
  el('num').innerHTML=[a,b].map((r,i)=>'<tr><th scope="row">'+(i?'Joint optimum':'Nash')+'</th>'+[r.total,r.perAgent,r.ratio,r.welfare].map(n=>'<td>'+fmt(n,5)+'</td>').join('')+'</tr>').join('');
  [...el('rows').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(inputs.every(([key,,,,,v])=>values[key]===(key==='delta'?rowValues[i]:v)))));
  draw();
}
const flip=a=>a==='C'?'F':'C';
const sponsor=k=>((k[0]==='C')+(k[1]==='C'))*values.g+(k==='CC'?2*values.m:0);
function cooperation(){
  game=Games.coord(values.g,values.m);
  const pay=game.payoffs,stable=game.pure;
  document.querySelectorAll('[data-key]').forEach(btn=>{
    const k=btn.dataset.key,eq=stable.includes(k);
    btn.innerHTML=pay[k].map(decimal).join(', ')+'<span>'+k+(eq?' · Nash':'')+'</span>';
    btn.classList.toggle('eq',eq);btn.setAttribute('aria-pressed',String(k===chosen));
    btn.onclick=()=>{chosen=k;cooperation()};
  });
  const a=pay[flip(chosen[0])+chosen[1]][0]-pay[chosen][0],b=pay[chosen[0]+flip(chosen[1])][1]-pay[chosen][1];
  function decision(id,gain){
    return id+(Math.abs(gain)<1e-10?' is indifferent':gain>0?' gains '+decimal(gain)+' by switching':' loses '+decimal(-gain)+' by switching');
  }
  const total=pay[chosen][0]+pay[chosen][1]-sponsor(chosen);
  el('explain').innerHTML='<b>'+profileLabels[chosen]+'.</b> '+decision('A',a)+'. '+decision('B',b)+'.<br>Sponsor pays '+decimal(sponsor(chosen))+' points. Joint value excluding transfers is '+decimal(total)+'.';
  let res='<strong>Pure Nash equilibria</strong> &nbsp; '+stable.join(' and ')+'. ';
  if(game.allMixed)res+='Both players are indifferent. Every pair of probabilities is an equilibrium.';
  else if(game.mixed!==null)res+='There is also a mixed equilibrium. Each coordinates with probability '+fmt(100*game.mixed,2)+'%.';
  else if(stable.length===2)res+='One equilibrium has a tie. Neither player has a profitable deviation there.';
  else if(stable[0]==='CC')res+='Each institution prefers to coordinate whatever the other does.';
  else res+='Each prefers independence even though both earn more if they coordinate.';
  el('balance').innerHTML=res;
  [...el('policies').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(values.g===policies[i][1]&&values.m===policies[i][2])));
}
function refresh(){
  for (const [k,v] of Object.entries(values)){
    el(k).value=v;el('out-'+k).value=k==='n'?v:fmt(v,2);
  }
  const second=location.hash==='#coordination';
  for(const s of ['invest','investNotes'])el(s).hidden=second;
  for(const s of ['coord','coordNotes'])el(s).hidden=!second;
  el(second?'link2':'link1').setAttribute('aria-current','page');
  el(second?'link1':'link2').removeAttribute('aria-current');
  if(second)cooperation();else investment();
}
function download(name,rows){
  const link=document.createElement('a');
  const data=rows.map(row=>row.join(',')).join('\r\n')+'\r\n';
  link.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));
  link.download=name+'.csv';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
el('data1').onclick=()=>{
  const keys=['n','theta','c','A','d'];
  const rows=[[...keys,'delta','selected','allocation','total','per_institution','ratio','welfare']];
  for(let i=0;i<=100;i++){
    const r=run(i/100);
    for(const k of ['nash','planner'])rows.push([...keys.map(key=>values[key]),i/100,Number(i/100===values.delta),k,r[k].total,r[k].perAgent,r[k].ratio,r[k].welfare]);
  }
  download('shared-investment',rows);
};
el('data2').onclick=()=>download('coordination',[['g','m','profile','A','B','pure_nash','sponsor','net_value','mixed_probability','all_probabilities'],...Object.entries(game.payoffs).map(([k,p])=>[values.g,values.m,k,...p,game.pure.includes(k),sponsor(k),decimal(p[0]+p[1]-sponsor(k)),game.mixed??'',game.allMixed])]);
window.addEventListener('hashchange',refresh);window.addEventListener('resize',draw);refresh();
