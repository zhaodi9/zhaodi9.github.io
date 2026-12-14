import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync,cpSync,mkdirSync} from 'node:fs'
import icons from '@primer/octicons'
import {marked} from 'marked'
const read = file=>readFileSync(file,'utf8')
const p=JSON.parse(read('profile.json'))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=name=>icons[name].toSVG()
const base=(process.env.SITE_URL || p.siteUrl).replace(/\/$/,'')
const posts=readdirSync('posts').filter(f=>f.endsWith('.md')).map(file=>{
  const [heading,meta,summary,...lines]=read('posts/'+file).trim().split(/\r?\n/)
  const [date,tags]=meta.split('|').map(x=>x.trim())
  const body=lines.join('\n'),url=file.replace(/\.md$/,'.html')
  if(!/^#[ ]/.test(heading)||!/^\d{4}-\d\d-\d\d$/.test(date)||!summary||!/^[a-z0-9-]+\.html$/.test(url)||['index','archive','tags','about'].includes(url.slice(0,-5)))throw Error(file)
  return {title:heading.slice(2),date,tags:tags.split(/[,，]/).map(x=>x.trim()),summary,body,url,time:Math.max(1,Math.ceil(body.length/300))}
}).sort((a,b)=>b.date.localeCompare(a.date))
const tags=[...new Set(posts.flatMap(x=>x.tags))]
const pill=t=>`<a class="pill" href="tags.html#${encodeURIComponent(t)}">${esc(t)}</a>`
const nav=[['index','home','首页'],['archive','archive','归档'],['tags','tag','标签'],['about','person','关于']]
const brand=esc(p.siteTitle)
const browserTitle = esc(p.browserTitle || p.siteTitle)
const [opening, ...rest] = p.bio.split('，')
const signature = rest.length
  ? `<strong>${esc(opening)}<svg aria-hidden="true" width="22" height="20" viewBox="0 0 22 20">
       <path d="M7 3h2v4h2v2h4v2h-4v2H9v4H7v-4H5v-2H1V9h4V7h2z"/>
       <path d="M17 0h2v2h2v2h-2v2h-2V4h-2V2h2zM16 15h2v2h-2z" opacity=".72"/>
     </svg></strong>${esc(rest.join('，'))}`
  : esc(p.bio)
mkdirSync('dist',{recursive:true})
const write=(file,content)=>writeFileSync('dist/'+file,content)
cpSync('assets','dist/assets',{recursive:true,filter:path=>!path.endsWith('/hills.png')})
cpSync('node_modules/@primer/octicons/LICENSE','dist/assets/octicons-license.txt')
// Change asset URLs when their contents change, including in local previews.
const versioned = name => 'assets/'+name+'?v='+createHash('sha256').update(read('assets/'+name)).digest('hex').slice(0,12)
const brandIcon = versioned('d-mark.svg')
const styles = versioned('style.css')
const appScript = versioned('app.js')
const gameScript = versioned('snake.js')
function page(id,title,content){
write(id+'.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title?esc(title)+' · ':''}${browserTitle}</title><link rel="icon" type="image/svg+xml" href="${brandIcon}">
<link rel="alternate" type="application/rss+xml" href="feed.xml"><link rel="stylesheet" href="${styles}">
<script>try{document.documentElement.dataset.theme=localStorage.theme||'light'}catch{}</script>
<script defer src="${appScript}"></script></head>
<body><header><div class="wrap bar"><a class="brand" href="index.html"><img class="brand-mark" src="${brandIcon}" width="27" height="27" alt="">${brand}</a>
<nav>${nav.map(([key,i,label])=>`<a href="${key}.html" ${key===id?'aria-current="page"':''}>${icon(i)}${label}</a>`).join('')}</nav>
<button class="search" aria-label="搜索文章">${icon('search')}<span>搜索文章…</span><kbd>/</kbd></button>
<button class="theme" aria-label="切换明暗主题">${icon('moon')}${icon('sun')}</button></div></header>
<div class="wrap layout"><aside>
  <section class="author-card" aria-label="作者简介">
    <img class="portrait" alt="${esc(p.name)}" src="assets/portrait.jpg" width="384" height="384">
    <div class="author-details">
      <p class="signature">${signature}</p>
      <div class="author-links">
        <span class="location">${icon('location')}${esc(p.location)}</span>
        ${p.github ? `<a href="https://github.com/${encodeURIComponent(p.github)}" aria-label="GitHub 主页">${icon('mark-github')}</a>` : ''}
        ${p.email ? `<a href="mailto:${esc(p.email)}" aria-label="给我写信">${icon('mail')}</a>` : ''}
        <button class="subscribe" aria-label="RSS 订阅" aria-haspopup="dialog">${icon('rss')}</button>
      </div>
    </div>
  </section>
<div class="topics"><h3>${icon('tag')}文章标签</h3>${tags.map(pill).join('')}</div></aside>
<main>${content}</main></div>
<footer class="wrap">© ${new Date().getFullYear()} ${brand} <a href="https://pages.github.com/">托管于 GitHub Pages</a></footer>
<dialog id="find"><div class="input">${icon('search')}<input type="search" placeholder="搜索标题、摘要、标签或正文" aria-label="搜索文章"><button data-close>Esc</button></div><div id="results"></div></dialog>
<dialog id="rss"><h2>通过 RSS 订阅博客</h2><p>将下方地址添加到你的 RSS 阅读器。</p><input readonly aria-label="订阅地址"><button id="copy">复制地址</button><button data-close>关闭</button></dialog>
<script type="application/json" id="data">${JSON.stringify(posts).replaceAll('<','\\u003c')}</script></body></html>`)
}
const meta=x=>`<div class="meta"><span>${icon('calendar')}${x.date}</span><span>${icon('clock')}${x.time} 分钟</span>${x.tags.map(pill).join('')}</div>`
function row(post) {
  const [year, month, day] = post.date.split('-')
  return `<article class="entry">
    <time class="entry-date" datetime="${post.date}" aria-label="${post.date}">
      <b>${month}.${day}</b><span>${year}</span>
    </time>
    <div class="entry-body">
      <h2><a href="${post.url}">${esc(post.title)}</a></h2>
      <p>${esc(post.summary)}</p>
      <div class="meta">${post.tags.map(pill).join('')}<span>${icon('clock')}${post.time} 分钟</span></div>
    </div>
  </article>`
}
page('index','',`<section class="arcade" aria-label="贪吃蛇小游戏" hidden>
  <div class="controls">
    <h2><svg width="21" height="16" viewBox="0 0 21 16" aria-hidden="true"><path d="M3 1h15v2h2v4h1v7h-2v1h-3v-2h-2v-2H7v2H5v2H2v-1H0V7h1V3h2z"/><path fill="var(--console)" d="M5 4h2v2h2v2H7v2H5V8H3V6h2zM13 7h2v2h-2zM16 4h2v2h-2z"/></svg>贪吃蛇</h2>
    <span id="status" aria-live="polite"></span>
    <span class="best">${icon('trophy')}<span>最高分</span><b id="best">0</b></span>
    <button id="freeze" aria-label="暂停演示" title="暂停演示">${icon('pause')}</button>
    <button id="play">${icon('play')}<span>玩一局</span></button>
  </div>
  <div id="board" tabindex="0" role="button" aria-label="开始贪吃蛇，方向键或滑动转向，空格暂停"></div>
  <small id="help" hidden>方向键或滑动转向，吃苹果得分，可以穿墙</small>
</section><script src="${gameScript}" defer></script>
<div class="section"><h1>${icon('repo')}最新文章</h1><a href="archive.html">全部文章 ${icon('arrow-right')}</a></div>${posts.slice(0,5).map(row).join('')}`)
page('archive','归档',`<h1>文章归档</h1><p>共 ${posts.length} 篇文章</p>`+[...new Set(posts.map(x=>x.date.slice(0,4)))].map(y=>`<h2 class="year">${y}</h2>`+posts.filter(x=>x.date.startsWith(y)).map(x=>`<a class="record" href="${x.url}"><time>${x.date.slice(5)}</time>${esc(x.title)}</a>`).join('')).join(''))
page('tags','标签',`<h1>文章标签</h1><div class="filters"><a class="pill" href="tags.html">全部</a>${tags.map(pill).join('')}</div>`+posts.map(row).join(''))
page('about','关于',`<div class="prose"><h1>关于我</h1>${marked(p.about)}</div>`)
for(const x of posts)page(x.url.slice(0,-5),x.title,`<a class="back" href="archive.html">← 文章归档</a><h1>${esc(x.title)}</h1>${meta(x)}<div class="prose">${marked(x.body)}</div>`)
write('feed.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${brand}</title><link>${base}/</link><description>${esc(p.intro)}</description>${posts.map(x=>`<item><title>${esc(x.title)}</title><link>${base}/${x.url}</link><guid>${base}/${x.url}</guid><pubDate>${new Date(x.date).toUTCString()}</pubDate><description>${esc(x.summary)}</description></item>`).join('')}</channel></rss>`)
