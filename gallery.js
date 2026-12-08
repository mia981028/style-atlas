let styles = [];
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const byId = id => document.getElementById(id);
const imagePath = (s,i) => 'images/'+s.id+'_'+'abcd'[i]+'.jpg';
function presentation(s) {
  return '<div class="meta"><span aria-hidden="true" class="colors">'+s.colors.map(c=>'<i style="--swatch:'+esc(c)+'"></i>').join('')+'</span>'+esc(s.medium)+'</div><h2>'+esc(s.name)+'</h2>';
}
function photo(s,cover) {
  const src=cover?'images/'+s.id+'-cover.webp':imagePath(s,0);
  return '<button class="photo" data-detail="'+s.id+'" aria-label="查看'+esc(s.name)+'全部图片"><img src="'+src+'" alt="'+esc(s.name)+'示例"><span class="count">'+s.captions.length+' 组图</span></button>';
}
function styleCode(s) {
  return '<div class="control"><code>'+esc(s.code)+'</code><button class="action" data-copy="'+s.id+'">复制</button></div>';
}
fetch('styles.json',{cache:'no-cache'}).then(r=>r.json()).then(list=>{
  styles=list.sort((a,b)=>b.date.localeCompare(a.date));
  byId('gallery').innerHTML=styles.map(s=>'<article class="tile">'+photo(s,true)+presentation(s)+styleCode(s)+'</article>').join('');
}).catch(()=>{byId('gallery').textContent='风格数据加载失败，请刷新重试。';});
let deck=[], previous;
function draw(){
  if(!deck.length){
    deck=styles.slice();
    for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    if(deck.length>1 && deck[0]===previous) [deck[0],deck[1]]=[deck[1],deck[0]];
  }
  const s=deck.shift(); previous=s;
  byId('spotlight').innerHTML='<article class="spot">'+'<div class="sample">'+photo(s,false)+styleCode(s)+'</div><div class="info">'+presentation(s)+'<p>'+esc(s.description)+'</p><button class="next" id="next">随机看下一个</button></div></article>';
  byId('notice').textContent='当前风格为'+s.name;
}
function changeMode(random){
  byId('gallery').hidden=random; byId('spotlight').hidden=!random;
  byId('all').setAttribute('aria-pressed',String(!random));byId('random').setAttribute('aria-pressed',String(random));
  if(random) draw();
}
byId('random').onclick=()=>changeMode(true);
byId('all').onclick=()=>changeMode(false);
function modal(title,html){
  byId('modalTitle').textContent=title;
  byId('body').innerHTML='<div class="details">'+html+'</div>';
  byId('detail').showModal(); byId('detail').scrollTop=0;
}
byId('detail').setAttribute('aria-labelledby','modalTitle');
byId('guide').onclick=()=>modal('风格码怎么用','<p>点风格码旁的「复制」，把整段参数粘贴到 Midjourney 提示词末尾。Niji 8 的混合风格码带 <code>--profile</code> 和 <code>--niji 8</code>，要一起复制。</p><p>可以加 <code>--sw</code> 调整风格强度，范围是 0 到 1000，默认 100。</p>');
byId('close').onclick=()=>byId('detail').close();
document.addEventListener('click',async event=>{
  const b=event.target.closest('button'); if(!b)return;
  if(b.id==='next'){draw();byId('next').focus();return;}
  const s=styles.find(s=>[b.dataset.detail,b.dataset.copy].includes(s.id)); if(!s)return;
  if(b.dataset.detail){
    const figures=s.captions.map((caption,i)=>'<figure><figcaption>'+esc(caption)+'</figcaption><img loading="lazy" src="'+imagePath(s,i)+'" alt="'+esc(s.name)+'，'+esc(caption)+'">'+styleCode(s)+'</figure>').join('');
    modal(s.name,'<p>'+esc(s.description)+'</p>'+(s.use?'<p>适合 '+esc(s.use)+'</p>':'')+'<p>'+ (s.tested?'已实测':'仅作者示例，尚未实测')+' ｜ <a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.source)+'</a> ｜ '+esc(s.date)+'</p>'+figures);
  }else{
    try{await navigator.clipboard.writeText(s.code);b.textContent='已复制';}
    catch{const range=document.createRange();range.selectNodeContents(b.previousElementSibling);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);b.textContent='请手动复制';}
  }
});
