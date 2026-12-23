(async function(){
 const archive=document.querySelector('#archive'), reel=document.querySelector('#reel')
 const el=(tag,value='')=>{const node=document.createElement(tag);node.textContent=value;return node}
 const artwork=new Map()
 function art(row,item,group){
   if(!artwork.has(group)){
     artwork.set(group,fetch('art/'+group+'.json').then(r=>r.ok?r.json():{}).catch(()=>({})))
   }
   const cover=el('img')
   cover.alt=''
   cover.className='cover'
   cover.style.cssText='height:auto;aspect-ratio:auto;object-fit:contain'
   cover.hidden=true
   cover.onload=()=>{cover.hidden=false}
   row.append(cover)
   return artwork.get(group).then(images=>{
     const src=images[item.title]
     if(typeof src==='string' && src.startsWith('data:image/webp;base64,'))cover.src=src
     else {cover.remove();return}
     return cover.decode().then(()=>cover.hidden=false,()=>cover.remove())
   })
 }
 try{
 const response=await fetch('favorites.json',{cache:'no-cache'})
 const db=await response.json(), years=Object.keys(db).sort().reverse()
 if(archive){
   const controls=el('div'), year=el('select'), category=el('select')
   year.setAttribute('aria-label','Year posted')
   category.setAttribute('aria-label','Category')
   year.add(new Option('All Time','all'))
   const selectedYears=()=>year.value==='all'?years:[year.value]
   years.forEach(y=>year.add(new Option(y,y)))
   const query=new URLSearchParams(location.search)
   if(years.includes(query.get('year')))year.value=query.get('year')
   controls.append(year,category)
   function render(){
     archive.replaceChildren(controls)
     for(const y of selectedYears())for(const [key,items] of Object.entries(db[y])){
       const type=key==='More'?'Albums':key
       if(category.value!=='All'&&category.value!==type)continue
       const section=el('section'),list=el('ul')
       section.append(el('h2',(key==='More'?'More albums I liked':key)+' · '+y),list)
       for(const item of items){
         const row=el('li'),copy=el('div')
         art(row,item,item.artGroup || (type==='Games'?'games':y))
         copy.append(el('strong',item.title),item.artist||'')
         row.append(copy);list.append(row)
       }
       archive.append(section)
     }
   }
   function refresh(preferred){
     category.replaceChildren(new Option('All categories','All'))
     const keys=[...new Set(selectedYears().flatMap(y=>Object.keys(db[y])).map(k=>k==='More'?'Albums':k))].sort()
     keys.forEach(k=>category.add(new Option(k,k)))
     if(keys.includes(preferred))category.value=preferred
     render()
   }
   function sync(){history.replaceState(null,'','?year='+year.value+'&category='+category.value)}
   year.onchange=()=>{refresh(category.value);sync()}
   category.onchange=()=>{render();sync()}
   refresh(query.get('category'))
   return
 }
 const type=reel.dataset.type
 const available=years.filter(y=>db[y][type]?.length)
 const picks=(type==='Albums'?available.slice(0,1):available).flatMap(year=>db[year][type].map(item=>({...item,year})))
 if(!picks.length)return
 let index=type==='Games'?Math.floor(Math.random()*picks.length):0,timer,start,slide=el('article')
 const link=el('a','View archive →'),prev=el('button','←'),next=el('button','→'),toggle=el('button','Play')
 prev.setAttribute('aria-label','Previous favorite');next.setAttribute('aria-label','Next favorite')
 const stage=el('div')
 stage.style.cssText='position:relative;display:flow-root;overflow:hidden;clear:both'
 stage.append(slide)
 reel.append(link,el('small',type==='Albums'?available[0]+' Year-End Favorites':'Favorite '+type),stage)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let request=0,finish
 async function show(delta){
   const id=++request
   index=(index+delta+picks.length)%picks.length
   const item=picks[index],copy=el('div'),incoming=el('article')
   copy.append(el('small',item.year+' · '+(index+1)+' / '+picks.length),el('h2',item.title),item.artist||'')
   const ready=art(incoming,item,type==='Games'?'games':item.year)
   incoming.append(copy)
   if(delta)await ready
   if(request!==id)return
   finish?.()
   link.href='favorites.html?year='+item.year+'&category='+type
   const old=slide
   slide=incoming
   if(!delta || reduced.matches || !slide.animate){stage.replaceChildren(slide);return}
   const height=stage.offsetHeight
   old.setAttribute('aria-hidden','true')
   old.style.cssText='position:absolute;top:0;left:0;width:100%;box-sizing:border-box'
   stage.append(slide)
   const distance=delta*(stage.clientWidth+16)
   const timing={duration:850,easing:'cubic-bezier(.42,0,.22,1)',fill:'both'}
   const move=(node,x,y)=>node.animate([x,y].map(n=>({transform:'translateX('+n+'px)'})),timing)
   const animations=[move(old,0,-distance),move(slide,distance,0),
     stage.animate([{height:height+'px'},{height:stage.offsetHeight+'px'}],timing)]
   const done=finish=()=>{
     if(done!==finish)return
     finish=null
     old.remove()
     animations.forEach(a=>a.cancel())
   }
   animations[1].onfinish=done
 }
 function play(on){
   clearInterval(timer);timer=null
   if(on)timer=setInterval(()=>{if(!document.hidden)show(1)},8000)
   toggle.textContent=on?'Pause':'Play'
   stage.setAttribute('aria-live',on?'off':'polite')
 }
 function step(d){if(timer)play(true);show(d)}
 if(picks.length>1){
   reel.append(prev,next,toggle)
   prev.onclick=()=>step(-1);next.onclick=()=>step(1);toggle.onclick=()=>play(!timer)
   stage.ontouchstart=e=>start=e.touches[0].clientX
   stage.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>45)step(dx<0?1:-1)}
   play(!reduced.matches)
 }
 show(0);reel.hidden=false
 }catch(error){if(archive)archive.textContent='Couldn’t load favorites. Please refresh to try again.';console.error(error)}
})()