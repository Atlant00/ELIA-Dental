(() => {
 const $ = (s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s))
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const arrow='<svg class="ic"><use href="#ne"/></svg>'
 const tool=document.createElement('dialog')
 tool.className='tool'
 tool.setAttribute('aria-labelledby','toolName')
 document.body.append(tool)
 const show=(html,cls='')=>{
   tool.className='tool '+cls
   tool.innerHTML='<button class="round exit" aria-label="Закрыть"><svg class="ic"><use href="#close"/></svg></button>'+html
   tool.showModal()
   tool.scrollTop=0
   $('.exit',tool).onclick=()=>tool.close()
 }
 tool.addEventListener('click',e=>{if(e.target===tool)tool.close()})
 const groups=[{name:'Консультация',items:[['Первичная консультация',3500]]},...window.services]
 const basket=groups.map(s=>s.items.map(()=>0))
 const money=n=>n.toLocaleString('ru-RU')+' ₽'
 function estimate(id){
   if($('#sheet').open)$('#sheet').close()
   const initial=id===''?-1:Number(id)+1
   show(`<div class="calc"><h2 id="toolName">Расчёт <em>стоимости</em></h2>
   <p>Выберите процедуры и количество. Это предварительная сумма по минимальным ценам. Точный план составит врач после осмотра.</p>
   <div class="filter-set"><button>Все услуги</button>${groups.map(g=>'<button>'+g.name+'</button>').join('')}<button>Выбрано</button></div>
   <div class="cost-list"></div>
   <div class="calc-bottom"><div aria-live="polite"><small>Предварительно</small><strong></strong></div><button class="clear-all">Сбросить</button><button class="pill dark">На консультацию ${arrow}</button></div></div>`)
   const filters=all('.filter-set button',tool)
   let active=initial
   function render(){
    let total=0,count=0,content=''
    groups.forEach((g,i)=>g.items.forEach(([name,price],j)=>{
     const n=basket[i][j]
     total+=price*n
     count+=n
     if(active===-1||active===i||(active===groups.length&&n)){
       content+=`<div class="cost-row"><div>${name}<small>${i?'от ':''}${money(price)}${n>1?' × '+n+' = '+money(price*n):''}</small></div>
       <div class="qty" data-i="${i}" data-j="${j}"><button aria-label="Убрать — ${name}" data-d="-1" ${n?'':'disabled'}>−</button><output>${n}</output><button aria-label="Добавить — ${name}" data-d="1" ${n>=32?'disabled':''}>+</button></div></div>`
     }
    }))
    $('.cost-list',tool).innerHTML=content||'<p>Пока ничего не выбрано. Откройте «Все услуги» и нажмите плюс рядом с процедурой.</p>'
    $('.calc-bottom strong',tool).textContent=(total?'от ':'')+money(total)
    filters.at(-1).textContent='Выбрано · '+count
    filters.forEach((b,i)=>b.setAttribute('aria-pressed',active===i-1))
   }
   filters.forEach((b,i)=>b.onclick=()=>{active=i-1;render();tool.scrollTop=0})
   $('.clear-all').onclick=()=>{basket.forEach(row=>row.fill(0));active=-1;render();tool.scrollTop=0}
   $('.cost-list').onclick=e=>{
     const b=e.target.closest('[data-d]')
     if(!b)return
     const {i,j}=b.parentElement.dataset
     basket[i][j]=clamp(basket[i][j]+Number(b.dataset.d),0,32)
     render()
     const el=$('.qty[data-i="'+i+'"][data-j="'+j+'"]')
     if(el)($('[data-d="'+b.dataset.d+'"]:enabled',el)||$('button:enabled',el)).focus({preventScroll:true})
   }
   $('.calc-bottom .pill').onclick=()=>{tool.close();window.book('Консультация')}
   render()
 }
 document.addEventListener('click',e=>{let b=e.target.closest('[data-estimate]');if(b)estimate(b.dataset.estimate)})

 function drag(el,move){
   let start
   el.onpointerdown=e=>{
     if(!e.isPrimary)return
     el.setPointerCapture(e.pointerId)
     start=e
   }
   el.onpointermove=e=>{
     if(!start||start.pointerId!==e.pointerId)return
     move(e.clientX-start.clientX,e.clientY-start.clientY)
     start=e
   }
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>start=null
   el.onkeydown=e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
       e.preventDefault();move(e.key==='ArrowRight'?45:-45,0)
     }
   }
 }
 const T=window.THREE
 const renderOn=canvas=>{
   if(!T||!window.WebGLRenderingContext)return null
   try{
    const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
    r.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
    return r
   }catch{return null}
 }
 window.panorama=photos=>{
   const rooms=['Ресепшен','Гостиная','Кабинет']
   show(`<canvas class="sphere" tabindex="0" aria-label="Осмотреться на 360 градусов"></canvas>
    <div class="view-head"><div class="kicker">Élia · Панорама 360°</div><button>Открыть фототур</button></div>
    <div class="view-panel"><h2 id="toolName"></h2><p>Виртуальный интерьер · Проведите по экрану, чтобы осмотреться</p>
    <div class="view-nav">${rooms.map(v=>'<button class="room">'+v+'</button>').join('')}<button class="zoomout" aria-label="Отдалить">−</button><button class="zoomin" aria-label="Приблизить">+</button></div></div>`,'vr')
   const c=$('.sphere'),renderer=renderOn(c)
   let yaw=0, pitch=0, fov=68, index=0, scene, camera, mesh, live=true, width=0,height=0
   const textures=[]
   if(renderer){
     scene=new T.Scene()
     camera=new T.PerspectiveCamera()
     mesh=new T.Mesh(new T.SphereGeometry(10,96,60).scale(-1,1,1),new T.MeshBasicMaterial({color:0x282318}))
     scene.add(mesh)
   }else c.className='panofallback'
   function draw(){
     if(!live)return
     const w=c.clientWidth,h=c.clientHeight
     if(!h||!w)return
     if(renderer){
      if(w!==width||h!==height){renderer.setSize(w,h,false);width=w;height=h}
      camera.aspect=w/h
      camera.fov=fov
      camera.updateProjectionMatrix()
      camera.lookAt(-Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.sin(yaw)*Math.cos(pitch))
      renderer.render(scene,camera)
     }else{
      const size=Math.max(h*1.6,w*.95)*68/fov
      c.style.background='url(view'+index+'.webp) repeat-x '+(w/2-size-yaw*size/Math.PI)+'px '+((h-size)/2+pitch*size*.32)+'px / '+2*size+'px '+size+'px'
     }
   }
   function room(i){
     index=i;yaw=0;pitch=0;fov=68
     $('#toolName').textContent=rooms[i]
     all('.room',tool).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
     if(renderer){
      const apply=tex=>{
        if(!live||index!==i)return
        mesh.material.map=tex
        mesh.material.color.set(0xffffff)
        mesh.material.needsUpdate=true
        draw()
      }
      if(textures[i])apply(textures[i])
      else textures[i]=new T.TextureLoader().load('view'+i+'.webp',tex=>{
        tex.colorSpace=T.SRGBColorSpace
        tex.wrapS=T.RepeatWrapping
        apply(tex)
      })
     }
     draw()
   }
   drag(c,(dx,dy)=>{yaw-=dx*.004*fov/60;pitch=clamp(pitch+dy*.004,-.55,.55);draw()})
   all('.room',tool).forEach((b,i)=>b.onclick=()=>room(i))
   function zoom(delta){fov=clamp(fov+delta,40,82);draw()}
   $('.zoomin').onclick=()=>zoom(-8)
   $('.zoomout').onclick=()=>zoom(8)
   c.onwheel=e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*3)}
   $('.view-head button').onclick=()=>{tool.close();photos()}
   window.addEventListener('resize',draw)
   tool.addEventListener('close',()=>{
    live=false;window.removeEventListener('resize',draw)
    if(renderer){textures.forEach(t=>t.dispose());mesh.geometry.dispose();mesh.material.dispose();renderer.dispose();renderer.forceContextLoss()}
   },{once:true})
   room(0)
 }
 // Parametric surfaces use a ring for each point of the vertical profile.
 function surface(rows,shape,material,n=96){
   const points=[],indices=[]
   rows.forEach(([y,r],j)=>{
     for(let i=0;i<n;i++){
       const a=i/n*2*Math.PI
       points.push(...shape(a,r,y,j))
       if(j){
        let k=j*n+i,l=j*n+(i+1)%n
        indices.push(k-n,k,l,l,l-n,k-n)
       }
     }
   })
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setIndex(indices);g.computeVertexNormals()
   return new T.Mesh(g,material)
 }
 function build(r){
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,100)
   r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.03
   const pivot=new T.Group()
   scene.add(pivot)
   const light=(color,power,x,y,z)=>{
    const l=new T.DirectionalLight(color,power)
    l.position.set(x,y,z);scene.add(l)
   }
   scene.add(new T.HemisphereLight(0xfff8ea,0xe5b888,1))
   light(0xfff1de,2,-3,4,4);light(0xffdfa1,3,3,3,-4);light(0xe4f0ff,.75,3,1,2)
   // Studio light panels reflected in the polished metal and ceramic.
   const env=document.createElement('canvas')
   env.width=1024;env.height=512
   const ctx=env.getContext('2d')
   const grad=ctx.createLinearGradient(0,0,0,512)
   ;['#fff4d9','#948474','#312e21','#211d1a','#b79c72'].forEach((c,i)=>grad.addColorStop(i/4,c))
   ctx.fillStyle=grad;ctx.fillRect(0,0,1024,512)
   ;[12,265,430,810,930].forEach((x,i)=>{ctx.fillStyle=i===1?'#e4ba80':'#fff';ctx.fillRect(x,96,i%2?34:94,254)})
   const map=new T.CanvasTexture(env)
   map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping
   scene.environment=map
   const paint=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,envMapIntensity:1.55})
   const ceramic=paint(0xfff6e5,.02,.22),gold=paint(0xe7be79,.91,.23),silver=paint(0xc8c6c3,.92,.21)
   const round=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
   const lathe=(rows,mat)=>surface(rows,round,mat)
   const implant=new T.Group(),connector=new T.Group(),base=new T.Group()
   const crown=surface([[-.72,.001],[-.72,.38],[-.67,.51],[-.52,.62],[-.29,.77],[.04,.89],[.24,.91],[.41,.88],[.52,.81],[.58,.72],[.58,.59],[.55,.47],[.5,.36],[.48,.19],[.48,.001]],(a,r,y)=>{
     const body=r*(1-.064*Math.cos(4*a)+.027*Math.sin(3*a))
     const cusp=Math.max(0,y+.04)*(.19*Math.cos(4*a+.65)+.08*Math.sin(3*a))*(r/.85)
     return [body*Math.cos(a),y+cusp,body*.87*Math.sin(a)]
   },ceramic)
   connector.add(lathe([[-.44,.001],[-.44,.19],[-.23,.19],[-.20,.36],[-.14,.42],[-.05,.44],[.03,.43],[.06,.35],[.35,.27],[.38,.22],[.38,.001]],gold))
   const shaft=lathe([[-1.85,.001],[-1.84,.12],[-1.73,.19],[-1.28,.27],[-.45,.322],[-.18,.36],[-.12,.41],[-.01,.41],[.01,.39],[.01,.2],[-.21,.2],[-.21,.001]],silver)
   base.add(shaft)
   const thread=surface(Array.from({length:400},(_,i)=>[-1.8+i/399*1.63,1]),(a,r,y)=>{
     const t=(y+1.8)/1.63,phase=(12*t-a/(2*Math.PI)+1)%1
     const root=t<.31?.15+.122*t/.31:.272+(t-.31)*.126
     return round(a,root+.103*Math.min(1,t*6,(1-t)*12)*Math.pow(1-Math.abs(2*phase-1),1.6),y)
   },silver,64)
   base.add(thread)
   implant.add(crown,connector,base)
   function shell(style,thin=false){
    const rows=[[-.62,.001],[-.616,.5],[-.6,.72],[-.56,.86],[-.49,.95],[-.38,.995],[0,1],[.28,.97],[.47,.89],[.57,.79],[.63,.65],[.665,.48],[.69,.2],[.69,.001]]
    return surface(rows,(a,r,y)=>{
      const x=Math.cos(a),z=Math.sin(a)
      const width=.50*r*(1+(style-.45)*.34*y)
      const u=Math.sign(x)*Math.pow(Math.abs(x),.76)*width
      const v=Math.sign(z)*Math.pow(Math.abs(z),.75)*r
      const curved=y+style*.23*Math.pow(Math.abs(u)*2,4)*Math.max(0,-y*2)
      return [u,curved,v*(thin?.064:.20+.14*(y+.6))-u*u*.62-.15*y*y]
    },ceramic,64)
   }
   const veneer=shell(.45,true)
   veneer.scale.setScalar(1.9)
   const smile=new T.Group()
   let form=.45
   function shape(value){
    form=value
    smile.children.forEach(t=>t.geometry.dispose())
    smile.clear()
    for(const dir of [-1,1]){
     let start=0
     ;[1,.8,.86,.8,.83,.94].forEach((w,i)=>{
       const tooth=shell(i===2?1:value)
       const a=(start+w/2)/3.3
       tooth.position.set(dir*3.3*Math.sin(a),[0,.13,.06,.12,.17,.22][i],3.3*Math.cos(a)-1.9)
       tooth.scale.set(w,[1,.91,1.02,.84,.83,.78][i],1)
       tooth.rotation.y=dir*a
       smile.add(tooth);start+=w+.006
     })
    }
   }
   shape(form)
   const objects=[implant,veneer,smile]
   pivot.add(...objects)
   let x=.28,y=.48,active=0,split=.55,scroll=0
   function draw(){
     const w=r.domElement.clientWidth,h=r.domElement.clientHeight
     if(!w||!h)return
     if(w!==r.domElement.width/r.getPixelRatio()||h!==r.domElement.height/r.getPixelRatio())r.setSize(w,h,false)
     camera.aspect=w/h
     camera.position.z=active===0?Math.max(11,6/camera.aspect):active===1?Math.max(6,5/camera.aspect):Math.max(10,14/camera.aspect)
     camera.updateProjectionMatrix()
     const gap=split*1.02
     crown.position.y=1.09+gap
     connector.position.y=.12
     base.position.y=-.09-gap
     pivot.rotation.set(x,y+scroll*.46,active===0?-.24:active===1?-.14:0,'YXZ')
     r.render(scene,camera)
   }
   function turn(dx,dy){y+=dx*.012;x=clamp(x+dy*.008,-1.15,1.15);draw()}
   drag(r.domElement,turn)
   all('.spin button').forEach((b,i)=>b.onclick=()=>turn(i?38:-38,0))
   new ResizeObserver(draw).observe(r.domElement)
   return {
     select(i){active=i;x=[.29,.16,.13][i];y=[.52,-.65,0][i];objects.forEach((m,k)=>m.visible=i===k);draw()},
     gap(v){split=v;draw()},
     shape(v){shape(v);draw()},
     shade(v){ceramic.color.set(v);draw()},
     scroll(v){scroll=v;draw()}
   }
 }
 const lab=$('#lab'),info=$('.lab-info'),canvas=$('#model'),tabs=all('.lab-tabs button')
 let model,tab=0,shade=1,form=45,gap=55
 const colors=['#ffffff','#fff6e5','#f4e1be','#e3c797']
 const names=['Холодный белый','Жемчужный','Слоновая кость','Тёплый']
 const data=[
  ['Зубной','имплант','Титановый имплант заменяет корень зуба. Абатмент соединяет его с керамической коронкой. Раздвиньте части модели, чтобы увидеть соединение.','Имплантация'],
  ['Керамический','винир','Тонкая накладка повторяет изгиб передней поверхности зуба. Поверните винир боком и сравните оттенки керамики.','Виниры'],
  ['Дизайн','улыбки','Выберите оттенок и контур режущего края на условной модели. Это визуальная примерка, результат лечения зависит от индивидуальных особенностей.','Виниры']
 ]
 function select(i){
   tab=i
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   const [first,last,desc,service]=data[i]
   info.innerHTML=`<h2>${first} <em>${last}</em></h2><p>${desc}</p>
   ${i?'<div class="tones">'+colors.map((c,k)=>'<button style="--shade:'+c+'" aria-label="'+names[k]+'"></button>').join('')+'<span></span></div>':''}
   ${i===1?'':'<label for="adjust">'+(i===0?'Собрать · Разобрать':'Прямой край · Скруглённый край')+'</label><input id="adjust" type="range" min="0" max="100" value="'+(i===0?gap:form)+'">'}
   <br><button class="text-btn" data-book="${service}">Обсудить с врачом ${arrow}</button>`
   if(motion)info.animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480})
   if(model){
     model.select(i)
     function tone(k){
       shade=k;model.shade(colors[k])
       all('.tones button').forEach((b,j)=>b.setAttribute('aria-pressed',k===j))
       $('.tones span').textContent=names[k]
     }
     if(i){all('.tones button').forEach((b,j)=>b.onclick=()=>tone(j));tone(shade)}
     else model.shade(colors[1])
     if(i!==1)$('#adjust').oninput=e=>{
       if(i===0){gap=Number(e.target.value);model.gap(gap/100)}
       else{form=Number(e.target.value);model.shape(form/100)}
     }
   }else if(canvas.hidden){
     $('.model-view img').src='care'+[1,0,2][i]+'.webp'
     all('.lab-info input,.lab-info label,.tones').forEach(el=>el.remove())
     $('.lab-info p').textContent='Для просмотра объёмной модели нужен браузер с поддержкой WebGL. Откройте каталог, чтобы узнать больше об услуге.'
   }
 }
 tabs.forEach((b,i)=>b.onclick=()=>select(i))
 select(0)
 const init=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return
   init.disconnect()
   const renderer=renderOn(canvas)
   if(renderer)model=build(renderer)
   else{
     canvas.hidden=true;$('.spin').style.display='none'
     canvas.insertAdjacentHTML('afterend','<img alt="">')
   }
   select(tab)
 },{rootMargin:'500px'})
 init.observe(lab)
 if(motion){
   const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
     if(e.isIntersecting){e.target.classList.replace('intro-wait','intro-seen');observer.unobserve(e.target)}
   }))
   all('.section-title h2,.staff-heading h2,.clinic-intro h2').forEach(h=>{h.classList.add('intro-wait');observer.observe(h)})
   let queue=false
   addEventListener('scroll',()=>{
    if(!model||queue)return
    queue=true
    requestAnimationFrame(()=>{
     queue=false
     const b=lab.getBoundingClientRect()
     if(b.top<innerHeight&&b.bottom>0){
      const offset=clamp((b.top+b.height/2-innerHeight/2)/innerHeight,-1,1)
      if(tab===0)model.gap((gap/100)*(1-clamp(offset*1.8,0,1)))
      model.scroll(offset)
     }
    })
   },{passive:true})
 }
})()
