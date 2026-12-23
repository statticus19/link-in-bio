(async function(){
 const archive=document.querySelector('#archive'), reel=document.querySelector('#reel')
 const el=(tag,value='')=>{const node=document.createElement(tag);node.textContent=value;return node}
 function art(row,item){
   if(item.art==null)return
   const cover=el('div')
   cover.className='cover'
   cover.style.setProperty('--pos',item.art*100/9+'%')
   row.append(cover)
 }
 try{
 const response=await fetch('favorites.json',{cache:'no-cache'})
 const db=await response.json(), years=Object.keys(db).sort().reverse()
 if(archive){
   const controls=el('div'), year=el('select'), category=el('select')
   year.setAttribute('aria-label','Year posted')
   category.setAttribute('aria-label','Category')
   years.forEach(y=>year.add(new Option(y,y)))
   const query=new URLSearchParams(location.search)
   if(years.includes(query.get('year')))year.value=query.get('year')
   controls.append(year,category)
   function render(){
     archive.replaceChildren(controls)
     for(const [key,items] of Object.entries(db[year.value])){
       const type=key==='More'?'Albums':key
       if(category.value!=='All'&&category.value!==type)continue
       const section=el('section'),list=el('ul')
       section.append(el('h2',(key==='More'?'More albums I liked':key)+' · '+year.value),list)
       for(const item of items){
         const row=el('li'),copy=el('div')
         if(item.rank)row.append(el('small','#'+item.rank))
         art(row,item)
         copy.append(el('strong',item.title),item.artist||'')
         row.append(copy);list.append(row)
       }
       archive.append(section)
     }
   }
   function refresh(preferred){
     category.replaceChildren(new Option('All categories','All'))
     const keys=Object.keys(db[year.value]).filter(k=>k!=='More')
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
 let index=0,timer,start
 const link=el('a','View archive →'),slide=el('article'),prev=el('button','←'),next=el('button','→'),toggle=el('button','Play')
 prev.setAttribute('aria-label','Previous favorite');next.setAttribute('aria-label','Next favorite')
 reel.append(link,el('small','Favorite '+type),slide)
 function show(delta){
   index=(index+delta+picks.length)%picks.length
   const item=picks[index],copy=el('div')
   link.href='favorites.html?year='+item.year+'&category='+type
   slide.replaceChildren();art(slide,item)
   copy.append(el('small',item.year+' · '+(index+1)+' / '+picks.length),el('h2',item.title),item.artist||'')
   slide.append(copy)
 }
 function play(on){
   clearInterval(timer);timer=null
   if(on)timer=setInterval(()=>{if(!document.hidden)show(1)},8000)
   toggle.textContent=on?'Pause':'Play'
   slide.setAttribute('aria-live',on?'off':'polite')
 }
 function step(d){play(false);show(d)}
 if(picks.length>1){
   reel.append(prev,next,toggle)
   prev.onclick=()=>step(-1);next.onclick=()=>step(1);toggle.onclick=()=>play(!timer)
   slide.ontouchstart=e=>start=e.touches[0].clientX
   slide.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>45)step(dx<0?1:-1)}
   play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 }
 show(0);reel.hidden=false
 }catch(error){if(archive)archive.textContent='Couldn’t load favorites. Please refresh to try again.';console.error(error)}
})()