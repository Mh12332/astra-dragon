'use strict';
const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>[...root.querySelectorAll(s)];
const books={astra:$('#book-astra'),ada:$('#book-ada')};
const titles={astra:'Astra · 星轨与流墨',ada:'Ada · 穿孔与构造'};
const home=$('#home'),gallery=$('#gallery'),viewer=$('#image'),stage=$('#stage');
function button(text,fn,box){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);box.append(b);return b;
}
function selectRow(box,i){
 all('button',box).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
}
function row(box,labels,change,initial=0){
 function choose(i){selectRow(box,i);change(i)}
 labels.forEach((label,i)=>button(label,()=>choose(i),box));choose(initial);
}
// The first chapter retains its original #p0 through #p9 and #note permalinks.
let active=null, currentLink=null,sections=[],ticking=false;
function updateNav(){
 ticking=false;
 document.body.classList.toggle('scrolled',scrollY>innerHeight*.65);
 if(!active)return;
 const area=books[active],part=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.35).pop()||sections[0];
 const link=$('.chapnav a[href="#'+part.id+'"]',area); if(!link||currentLink===link)return;
 currentLink?.removeAttribute('aria-current');currentLink?.classList.remove('live');
 link.classList.add('live');link.setAttribute('aria-current','location');currentLink=link;
 const strip=link.parentElement;const delta=link.getBoundingClientRect().left-strip.getBoundingClientRect().left;
 if(delta<8||delta+link.offsetWidth>strip.clientWidth-14) strip.scrollLeft+=delta-(strip.clientWidth-link.offsetWidth)/2;
}
function route(){
 let id=location.hash.slice(1); if(id==='astra')id='p0';
 const part=document.getElementById(id);
 const target=part?.closest('.reader');
 active=Object.keys(books).find(key=>target===books[key])||null;
 for(const [key,page] of Object.entries(books))page.hidden=active!==key;
 home.hidden=!!active;document.body.classList.toggle('cover',!active);
 document.title=(active?titles[active]+' ｜ ':'')+'GPT 龙娘设定集';
 if(viewer.open)viewer.close();if(gallery.open)gallery.close();
 currentLink?.classList.remove('live');currentLink?.removeAttribute('aria-current');currentLink=null;sections=target?all('section',target):[];
 if(active&&part!==sections[0]&&part!==target)part.scrollIntoView({block:'start'});else scrollTo(0,0);
 updateNav();
}
window.addEventListener('hashchange',route);
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateNav);ticking=true}},{passive:true});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(a&&location.hash===a.hash&&!e.ctrlKey&&!e.metaKey){e.preventDefault();route()}
});
const plates=[];
for(const [key,book] of Object.entries(books)){
 const who=key==='ada'?'Ada':'Astra';
 for(const fig of all('figure',book)){
  const im=$('img',fig),src=im.getAttribute('src'),label=src.split('/').pop().replace('.png','');
  im.width=1536;im.height=1024;
  const size=({'主视觉':[1024,1536],'异色龙瞳':[1774,887],'行动与创作':[2172,724],'鳞片龙角':[1024,1536]})[label];
  if(size){im.width=size[0];im.height=size[1]}
  const obj={key,who,im,src,label,card:label==='标准人设卡'};plates.push(obj);
  const cap=document.createElement('figcaption');fig.append(cap);
  const open=()=>showPlate(plates.filter(p=>p.key===key),obj);
  const btn=button('',open,cap);btn.innerHTML='<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg>'+label+'　·　放大原画';
  im.onclick=open;
 }
}
// Gallery / full-resolution viewer
let sequence=[],position=0;
function filterGrid(mode){
 const grid=$('.grid',gallery);
 const list=plates.filter(p=>mode==='all'||mode===p.key||(mode==='cards'&&p.card));
 grid.replaceChildren();grid.classList.toggle('cards',mode==='cards');gallery.scrollTop=0;
 $('#g-title').textContent=mode==='cards'?'标准人设卡':'原画索引';
 all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
 for(const p of list){
  const b=button('',()=>showPlate(list,p),grid);
  const t=document.createElement('span');t.className='thumbnail';const img=new Image();img.alt='';img.loading='lazy';img.src=p.src;t.append(img);
  const caption=document.createElement('span');caption.textContent=p.who+'　/　'+p.label;b.append(t,caption)
 }
}
for(const b of all('[data-view]'))b.onclick=()=>filterGrid(b.dataset.view);
for(const b of all('.gallery-open'))b.onclick=()=>{filterGrid(b.dataset.filter);gallery.showModal()};
function originalLink(a,p){
 a.href=p.src;
 if(location.protocol==='file:'){
  a.target='_blank';a.rel='noopener';a.removeAttribute('download');
  a.setAttribute('aria-label','在新标签打开原图');
  if(a.id==='save')$('span',a).textContent='打开原图';
  else a.textContent='打开人设卡原图 ↗'
 }else a.download=p.who+'-'+p.label+'.png';
}
function showPlate(list,p){
 sequence=list;position=list.indexOf(p);const img=$('img',stage);img.src=p.src;img.alt=p.im.alt;
 $('#caption').textContent=p.who+'　/　'+p.label;$('.pager span').textContent=(position+1)+'　/　'+list.length;
 originalLink($('#save'),p);
 if(!viewer.open)viewer.showModal();zoom(false);
}
function zoom(large,x=.5,y=.5){
 const im=$('img',stage);stage.style.setProperty('--native',sequence[position].im.getAttribute('width')+'px');
 stage.classList.toggle('zoomed',large);$('#zoom span').textContent=large?'适应屏幕':'放大';
 $('#zoom').setAttribute('aria-pressed',String(large));
 stage.scrollTo(large?stage.scrollWidth*x-stage.clientWidth/2:0,large?stage.scrollHeight*y-stage.clientHeight/2:0);
}
const pic=$('img',stage);
pic.onclick=e=>zoom(!stage.classList.contains('zoomed'),e.offsetX/pic.width,e.offsetY/pic.height);
$('#zoom').onclick=()=>zoom(!stage.classList.contains('zoomed'));
function turn(delta){showPlate(sequence,sequence[(position+delta+sequence.length)%sequence.length])}
$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);
viewer.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}};
for(const d of [viewer,gallery]){
 $('.exit',d).onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d&&e.target===gallery){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
}
stage.onclick=e=>{if(e.target===stage)viewer.close()};
const palettes={
 astra:['40234F 73547C E2B375 F2EAF5 452A55 E8DFE8 F5D7A7 7347AE E9A13D EBDACA CEB6E3 8952A5','深紫裙身 梅紫裙褶 香槟金饰 珠白薄纱 紫黑手套 银白发丝 香槟挑染 紫色右瞳 金色左瞳 象牙白鳞角 淡紫翼膜 尾尖墨色'],
 ada:['424C4C 6F3C3A F6E0CD 513F3D 895644 CE9968 E4A360 884242 805945 F1D5C0 596762 C98564','深青外套 酒红里衬 象牙白领巾 炭褐袜面 赤棕皮革 铜金滚边 琥珀双眼 铜红长发 褐色角根 浅象牙翼膜 青灰尾鳞 红铜尾尖']
};
for(const [key,[inks,swatches]] of Object.entries(palettes)){
 const box=$('.sheet article',books[key]),bar=document.createElement('div'),info=document.createElement('div');
 bar.className='colors';info.className='color-label';box.append(bar,info);
 const out=document.createElement('output'),a=document.createElement('a'),model=plates.find(p=>p.key===key&&p.card);
 a.textContent='下载人设卡 ↓';originalLink(a,model);info.append(out,a);
 const names=swatches.split(' '),hex=inks.split(' ');
 row(bar,names,i=>{out.textContent='色板取样　'+names[i]+'　#'+hex[i]});
 [...bar.children].forEach((b,i)=>{b.title=b.textContent+' #'+hex[i];b.setAttribute('aria-label',b.title);b.textContent='';b.style.setProperty('--chip','#'+hex[i])})
}
const states=[['日常',579,20,0,'「慢慢说，我在听。」','呆毛自然卷起，头顶空着。右眼里只有星云，尾尖在身后轻轻摆动。'],['思考',879,10,1,'「等一下，让我再看一遍。」','眉头轻收，右手扶镜。单环在呆毛周围浮起，对应紫瞳中的一道金轨。'],['灵感',1177,0,2,'「啊，这两条线能接上！」','头顶双环交错，紫瞳里展开多重星轨。她扬起眉毛，忍不住笑出声来。'],['困惑',680,472,0,'「咦？这里是不是少了一折？」','头稍微歪向一边，呆毛弯成问号。光环隐去，双眼回到日常状态。'],['得意',1070,472,0,'「这次，轮到我先想到了。」','下巴微扬，嘴角先动，呆毛跟着翘起。留一点弧度，像发丝被风带起来。']];
row($('#modes'),states.map(t=>t[0]),i=>{
 const [name,x,y,line,speech,detail]=states[i],face=$('#face');
 face.style.left=-x/285*100+'%';face.style.top=-y/440*100+'%';face.alt='Astra · '+name;
 $('.eye').style.objectPosition='center '+line*50+'%';$('#label').textContent=speech;$('#tip').textContent=detail;
});
const moments=[['日常','「这一段路，你平常怎么走？」','她先听人把话说完。遇见感兴趣的地方，尾尖才会在桌下悄悄动一下。'],['校准','「慢一点。让水再走一趟。」','她屏住呼吸，盯着檐口的一小截铜边。瞳中的细刻度一格一格掠过。'],['惊喜','「原来它会从这里绕过去！」','新发现让她忘了刚才的推断。眼底留下一弯亮线，她已经伸手去拿笔。']];
row($('#ada-modes'),moments.map(t=>t[0]),i=>{
 const im=$('.ada-face img');im.style.transform='translateX('+(-100*i/3)+'%)';im.alt='Ada · '+moments[i][0];
 $('#ada-label').textContent=moments[i][1];$('#ada-tip').textContent=moments[i][2];
});
// One aperture per row. Draw a projected barrel vault from the selected dimensions.
const fields=[['通宽',2,3,4,5,6],['跨数',2,3,4,5,6],['拱高',.6,.9,1.2,1.5,1.8]],initial=[2,3,2],choice=initial.slice();
const rows=fields.map(([name,...values],j)=>{
 const block=document.createElement('div');block.className='holes';$('#punchcard').append(block);
 const lab=document.createElement('span');lab.textContent=name;block.append(lab);
 values.forEach((n,i)=>button(n,()=>{choice[j]=i;draw()},block).setAttribute('aria-label',name+n+(j===1?'跨':'米')));
 return block;
});
function draw(){
 const [width,bays,rise]=fields.map((f,i)=>f[choice[i]+1]);rows.forEach((r,j)=>selectRow(r,choice[j]));
 $('#dimensions').textContent='宽 '+width+' 米　·　'+bays+' 跨　·　拱高 '+rise.toFixed(1)+' 米';
 const w=width*41,h=rise*46,L=bays*39,x0=(540-w-L)/2,y0=284;
 let s='<g stroke-linecap="round" stroke-linejoin="round" fill="none">';
 function line(a,b,ink='#35625a',stroke=1,attr=''){s+='<path d="M'+a+' L'+b+'" stroke="'+ink+'" stroke-width="'+stroke+'" '+attr+'/>'}
 const p=(x,y,z)=>[x0+x+39*z,y0-y-13*z];
 for(let j=0;j<=bays;j++)line(p(-24,0,j),p(w+24,0,j),'#be865b',.75);
 for(let i=0;i<=8;i++)line(p(w*i/8,0,-.25),p(w*i/8,0,bays+.25),'#be865b',.7);
 for(let j=bays;j>=0;j--){
  const ink=j===0?'#16433e':'#3e6c64';
  for(const x of [0,w]){
   line(p(x,0,j),p(x,83,j),ink,j===0?3.1:1.7);line(p(x-4,0,j),p(x+4,0,j),ink,2);
  }
  s+='<path d="M'+p(0,83,j)+' Q'+p(w/2,83+h*2,j)+' '+p(w,83,j)+'" stroke="'+ink+'" stroke-width="'+(j===0?2.8:1.55)+'"/>';
 }
 for(let j=0;j<=10;j++){const f=j/10;line(p(w*f,83+4*h*f*(1-f),0),p(w*f,83+4*h*f*(1-f),bays),'#34645c',j%5===0?1.6:.75)}
 for(const x of [0,w,w/2])line(p(x,0,0),p(x,97+h,0),'#a95c37',.9,'stroke-dasharray="3 4"');
 for(const x of [0,w]){line(p(x,-9,0),p(x,-20,0),'#a95c37');line(p(x,83,0),p(w/2,83+h,0),'#a95c37',.8)}
 line(p(0,-14,0),p(w,-14,0),'#a95c37');
 $('#arcade').innerHTML=s+'</g>';
}
$('#reset-punch').onclick=()=>{choice.splice(0,3,...initial);draw()};draw();route();
