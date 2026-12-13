const $=s=>document.querySelector(s)
const posts=JSON.parse($('#data').textContent)
$('.theme').onclick=()=>{
  const root=document.documentElement
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
  try{localStorage.theme=root.dataset.theme}catch{}
}
function filter(){
  if(!$('.filters'))return
  const tag=location.hash.slice(1)
  $('.filters').querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash.slice(1)===tag))
  document.querySelectorAll('article').forEach((el,i)=>el.hidden=!!tag&&!posts[i].tags.some(t=>encodeURIComponent(t)===tag))
}
filter()
window.onhashchange=filter
const input=$('#find input'),results=$('#results')
function search(){
  const query=input.value.trim().toLowerCase()
  results.replaceChildren()
  for(const x of posts){
    if(![x.title,x.summary,x.body,...x.tags].join(' ').toLowerCase().includes(query))continue
    const a=document.createElement('a')
    a.href=x.url
    a.textContent=x.title
    results.append(a)
  }
  if(!results.children.length)results.textContent='没有找到文章，换个关键词试试。'
}
input.oninput=search
input.onkeydown=e=>{if(e.key==='Enter')results.querySelector('a')?.click()}
$('.search').onclick=()=>{input.value='';search();$('#find').showModal();input.focus()}
document.onkeydown=e=>{
  if(e.key==='/'&&!$('dialog[open]')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();$('.search').click()}
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('.subscribe').onclick=()=>{
  $('#rss input').value=new URL('feed.xml',location.href).href
  $('#copy').textContent='复制地址'
  $('#rss').showModal()
}
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#rss input').value);$('#copy').textContent='已复制'}
  catch{$('#rss input').select();$('#copy').textContent='请手动复制选中地址'}
}
