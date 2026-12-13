(() => {
  const game = document.querySelector('.arcade')
  const board = document.querySelector('#board')
  const play = document.querySelector('#play')
  const freeze = document.querySelector('#freeze')
  const scoreLabel = document.querySelector('#status')
  const record = document.querySelector('#best')
  const help = document.querySelector('#help')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const rows = 7
  const arrows = ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']
  const moves = [[1,0],[0,1],[-1,0],[0,-1]]
  let cols, tiles, shades, snake, apple, dir, score, timer, mode, turns
  let visible = true
  let best = 0
  try { best = Number(localStorage.snakeBest) || 0 } catch {}
  record.textContent = best
  game.hidden = false

  function setup() {
    cols = Math.max(15, Math.round(board.clientWidth / 17))
    board.style.setProperty('--cols',cols)
    board.replaceChildren()
    tiles = Array.from({length:rows*cols},()=>board.appendChild(document.createElement('i')))
    // A fixed decorative pattern keeps the board stable between rounds.
    let seed = 371
    shades = tiles.map(()=>{
      seed = seed*16807 % 2147483647
      const v = seed / 2147483647
      return v < .58 ? '' : v < .78 ? 'g1' : v < .91 ? 'g2' : v < .98 ? 'g3' : 'g4'
    })
    const head = 3*cols + Math.floor(cols*.44)
    snake = [head,head-1,head-2,head-2+cols,head-2+2*cols,head-3+2*cols,head-4+2*cols,head-5+2*cols]
    apple = head + Math.ceil(cols*.23)
    dir = 0
    turns = []
    score = 0
  }
  function draw() {
    tiles.forEach((el,i)=>el.className=shades[i])
    snake.forEach((pos,i)=>tiles[pos].className=i===0?'head':i>=snake.length-2?'body tail':'body')
    board.style.setProperty('--dir',dir*90+'deg')
    if(apple !== undefined) tiles[apple].className='apple'
    scoreLabel.textContent = ['demo','still'].includes(mode) ? '' :
      (mode==='over'?'结束 · ':mode==='won'?'通关 · ':'')+score+' 分'
  }
  function schedule() {
    clearTimeout(timer)
    if(visible && !document.hidden && (mode==='playing'||mode==='demo'))
      timer = setTimeout(step,mode==='demo'?230:Math.max(115,235-score*5))
  }
  function setMode(next) {
    mode = next
    board.dataset.mode = mode
    const demo = mode==='demo'||mode==='still'
    freeze.hidden = !demo
    freeze.title = mode==='demo'?'暂停演示':'继续演示'
    freeze.setAttribute('aria-label',freeze.title)
    freeze.innerHTML = mode==='demo'?'<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z"/></svg>':'<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 2v12l10-6z"/></svg>'
    play.querySelector('span').textContent = demo?'玩一局':mode==='playing'?'暂停':mode==='paused'?'继续':'再来一局'
    play.querySelector('svg').style.display = demo?'':'none'
    board.setAttribute('aria-label',mode==='playing'?'方向键或滑动转向，点击暂停':play.textContent+'贪吃蛇')
    help.hidden = demo
    draw()
    schedule()
  }
  function neighbor(pos,d) {
    const [dx,dy] = moves[d]
    return (Math.floor(pos/cols)+dy+rows)%rows*cols + (pos%cols+dx+cols)%cols
  }
  // Find a short path to the apple, treating the body as an obstacle.
  function autopilot() {
    const queue = [[snake[0],null]]
    const seen = new Set(snake)
    for(const [pos,first] of queue) {
      for(const d of [dir,(dir+1)%4,(dir+3)%4,(dir+2)%4]) {
        const next = neighbor(pos,d)
        if(seen.has(next)) continue
        if(next===apple) return first??d
        seen.add(next)
        queue.push([next,first??d])
      }
    }
    return dir
  }
  function step() {
    const demo = mode==='demo'
    dir = demo ? autopilot() : turns.shift()??dir
    const pos = neighbor(snake[0],dir)
    if(snake.slice(0,-1).includes(pos)) {
      if(demo) {setup();setMode('demo')} else setMode('over')
      return
    }
    snake.unshift(pos)
    if(pos!==apple || demo) snake.pop()
    if(pos===apple) {
      if(!demo && ++score>best) {
        best = score
        record.textContent = best
        try {localStorage.snakeBest=best} catch {}
      }
      const free = tiles.map((_,i)=>i).filter(i=>!snake.includes(i))
      apple = free[Math.floor(Math.random()*free.length)]
      if(!free.length) return setMode('won')
    }
    draw()
    schedule()
  }
  function toggle() {
    if(mode==='playing') return setMode('paused')
    if(mode!=='paused') setup()
    setMode('playing')
    board.focus({preventScroll:true})
  }
  function turn(d) {
    if(mode!=='playing') toggle()
    const last = turns.at(-1)??dir
    if(turns.length<2 && d%2!==last%2) turns.push(d)
  }
  play.onclick = toggle
  freeze.onclick = ()=>setMode(mode==='demo'?'still':'demo')
  board.onkeydown = e=>{
    const d = arrows.indexOf(e.key)
    if(d>=0) {e.preventDefault();turn(d)}
    if(e.key===' '||e.key==='Enter') {e.preventDefault();if(!e.repeat)toggle()}
    if(e.key==='Escape'&&mode==='playing') setMode('paused')
  }
  let start
  board.onpointerdown = e=>{
    if(!e.isPrimary||e.button!==0)return
    board.setPointerCapture(e.pointerId)
    start = [e.clientX,e.clientY]
  }
  board.onpointercancel = ()=>{start=null}
  board.onpointerup = e=>{
    if(!start||!e.isPrimary)return
    const dx=e.clientX-start[0], dy=e.clientY-start[1]
    start=null
    if(Math.max(Math.abs(dx),Math.abs(dy))<10) return toggle()
    turn(Math.abs(dx)>Math.abs(dy)?dx>0?0:2:dy>0?1:3)
  }
  function pause() {if(mode==='playing')setMode('paused')}
  window.addEventListener('blur',pause)
  document.addEventListener('focusin',e=>{if(!game.contains(e.target))pause()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();schedule()})
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(!visible)pause()
    schedule()
  }).observe(game)
  motion.onchange=()=>{if(motion.matches&&mode==='demo')setMode('still')}
  setup()
  setMode(motion.matches?'still':'demo')
  new ResizeObserver(()=>{
    if(['demo','still'].includes(mode)&&cols!==Math.max(15,Math.round(board.clientWidth/17))){
      setup()
      draw()
    }
  }).observe(board)
})()
