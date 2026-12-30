'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const ware=[
 ['白露','花器','米白斑釉','13 × 21','米白色的表面散著細小鐵斑。細長的縱向刻紋在肩部漸漸展開，白天的光會沿著凹槽移動。'],
 ['青潭','花器','孔雀青釉','17 × 15','讓青綠色在圓鼓的腹部深淺相疊。窄口收住器形，從上面看，明亮的口沿像池面的一圈水紋。'],
 ['柿紅','飯碗','赤褐霧釉','15 × 6','從柿子熟透的顏色取一層暖紅。外壁保留拉坯的水平細線，沿口留出一道淡色的邊。'],
 ['遠岫','茶杯','靛藍雙色釉','8 × 8','深藍從杯底向上漫開，和乳白相接的邊線忽高忽低，像隔著晨霧看到的山脊。'],
 ['麥穗','茶杯','淡黃砂釉','9 × 5.6','短圓杯身刻出一圈柔和的直稜。暖黃的砂點在米色底上聚散，內壁也能看見細小的斑紋。'],
 ['玄月','飯碗','墨褐釉','13 × 7','在深色釉面上留一道琥珀色口沿。側看是細微的折線，俯視時，口沿會把紋理圍成一輪圓月。']
];
const order=[0,2,3,1,5,4],saved=new Set(),dlg=$('dialog'),fav='<svg aria-hidden="true"><use href="#heart"/></svg>';
let item=0,backup=[];
const pic=(i,v)=>'assets/'+i+'-'+v+'.webp',number=i=>'0'+(i+1);
function sync(){
 for(const btn of $$('.fav')){
  const i=+btn.dataset.id,on=saved.has(i);
  btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',(on?'取消收藏':'收藏')+ware[i][0]);
  btn.innerHTML=fav+(btn.id==='keep'?(on?'移出收藏盤':'放入收藏盤'):'');
 }
 $('#count').textContent=saved.size;
 $('#summary').textContent=saved.size?'已收藏 '+saved.size+' 件':'尚未收藏，按愛心把喜歡的器物放上來。';
 $('#removeAll').hidden=!saved.size;$('#undo').hidden=!backup.length;
 const root=$('#display');root.replaceChildren();
 if(!saved.size){
  root.innerHTML='<div class="ghost" aria-hidden="true">'+['bud','bowl','cup'].map(id=>'<svg><use href="#'+id+'"/></svg>').join('')+'</div>';return
 }
 for(const i of saved){
  const tile=document.createElement('div');
  tile.innerHTML='<button class="inspect" aria-haspopup="dialog"><img alt="" src="'+pic(i,'tray')+'">'+ware[i][0]+'</button><button class="out" aria-label="移除'+ware[i][0]+'">移除</button>';
  tile.firstChild.onclick=()=>openItem(i,true);
  tile.lastChild.onclick=()=>{
   const ix=[...saved].indexOf(i);toggle(i);
   ($$('.out')[Math.min(saved.size-1,ix)]||$('.options a')).focus({preventScroll:true});
  };
  root.append(tile)
 }
}
function toggle(i){
 const add=!saved.has(i);backup=[];
 if(add)saved.add(i);else saved.delete(i);
 sync();$('#speak').textContent=ware[i][0]+(add?'已加入':'已移除')+'，共 '+saved.size+' 件。';
}
let returnToTray=false;
function view(n){
 const label=['側面','俯視'][n];$('#large').src=pic(item,n?'above':'side');
 $('#large').alt=ware[item][0]+ware[item][1]+'的'+label+'圖';
 $$('.switch button').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
}
function openItem(i,tray=false){
 item=i;returnToTray=tray;
 const [name,cat,glaze,size,text]=ware[i];
 $('#title').textContent=name;$('#code').textContent='NO. '+number(i)+'　／　'+cat+'　·　'+glaze;
 $('#dim').textContent='外徑 × 高　'+size+' cm';$('#note').textContent=text;
 const b=$('#keep');b.className='fav';b.dataset.id=i;b.onclick=()=>toggle(i);
 const on=saved.has(i);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'取消收藏':'收藏')+name);b.innerHTML=fav+(on?'移出收藏盤':'放入收藏盤');
 view(0);dlg.showModal();dlg.scrollTop=0;
}
$$('.pin').forEach((b,i)=>b.onclick=()=>openItem(i));
$$('.switch button').forEach((b,i)=>b.onclick=()=>view(i));
$('.close').onclick=()=>dlg.close();
dlg.onclose=()=>{if(returnToTray&&!dlg.open)($$('.inspect')[[...saved].indexOf(item)]||$('.options a')).focus({preventScroll:true})};
dlg.onkeydown=e=>{
 if(e.key!=='Tab')return;
 const a=$('.close'),b=$('#keep');
 if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}
 if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}
};
function filter(index){
 const buttons=$$('#filters button'),root=$('#objects');root.replaceChildren();
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 for(const i of order){
  const [name,cat,glaze]=ware[i];if(index&&cat!==buttons[index].textContent.trim())continue;
  const node=document.createElement('article');
  node.innerHTML='<button class="object" aria-haspopup="dialog"><img src="'+pic(i,'side')+'" alt=""><span><strong>'+name+'</strong><small>'+cat+'　·　'+glaze+'</small></span></button><button class="fav" data-id="'+i+'"></button>';
  node.firstChild.onclick=()=>openItem(i);node.lastChild.onclick=()=>toggle(i);
  root.append(node);
 }
 $('#result').textContent='共 '+root.childElementCount+' 件';sync();
}
$$('#filters button').forEach((b,i)=>b.onclick=()=>filter(i));
$('#removeAll').onclick=()=>{backup=[...saved];saved.clear();sync();$('#undo').focus({preventScroll:true})};
$('#undo').onclick=()=>{backup.forEach(i=>saved.add(i));backup=[];sync();$('#removeAll').focus({preventScroll:true})};
filter(0);
