(() => {
  const $ = (s, root=document) => root.querySelector(s)
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s))
  const icon = id => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`
  const num = n => String(n+1).padStart(2,'0')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const toRub = n => n.toLocaleString('ru-RU')+' ₽'
  const services = window.services = [
    {name:'Виниры',doctor:0,info:'Перед выбором оттенка и формы мы смотрим, как вы говорите и улыбаетесь. Будущий контур зубов можно примерить на временной модели.',price:45000,
      items:[['Моделирование улыбки',12000],['Керамический винир',45000],['Временный винир',6000]]},
    {name:'Имплантация',doctor:1,info:'Хирург и ортопед вместе планируют положение импланта с учётом будущей коронки. Для точного расчёта стоимости понадобится снимок. Коронка оплачивается отдельно.',price:55000,
      items:[['Установка импланта',55000],['Коронка на импланте',48000],['Пластика мягких тканей',18500]]},
    {name:'Ортодонтия',doctor:2,info:'Ортодонт изучит прикус и покажет, как может меняться положение зубов. Вместе сравним элайнеры и брекеты по срокам и удобству для вас.',price:78000,
      items:[['Диагностика у ортодонта',8000],['Установка брекетов на одну челюсть',78000],['Курс лечения на элайнерах',195000],['Установка ретейнера',11500]]},
    {name:'Лечение зубов',doctor:3,info:'Покажем вам проблемные участки на экране. Под увеличением врач сможет рассмотреть мелкие детали и сохранить больше здоровых тканей зуба.',price:9500,
      items:[['Лечение кариеса',9500],['Восстановление формы зуба',14500],['Лечение каналов под микроскопом',18000]]},
    {name:'Гигиена',doctor:3,info:'Снимем зубные отложения, отполируем поверхность эмали и подберём щётку и средства для ухода с учётом чувствительности зубов.',price:8500,
      items:[['Профессиональная гигиена',8500],['Гигиена с брекетами',10800],['Кабинетное отбеливание',32000]]},
    {name:'Протезирование',doctor:0,info:'Врач оценит сохранность зуба и обсудит, каким способом можно восстановить его форму. Будущую коронку или вкладку спроектируем по цифровому скану.',price:34000,
      items:[['Керамическая вкладка',34000],['Коронка из диоксида циркония',44000],['Цельнокерамическая коронка',48000]]}
  ]
  const faq = [
    ['Что взять на первый приём?', 'Возьмите паспорт и, если у вас есть, недавние снимки и выписки. Заранее делать новые снимки не нужно. Сообщите врачу, какие препараты принимаете и есть ли аллергия.'],
    ['Сколько времени занимает консультация?', 'Обычно мы отводим около часа. Этого хватает на знакомство, осмотр и обсуждение вариантов. Для сложного плана лечения может понадобиться отдельная встреча с несколькими специалистами.'],
    ['Можно ли узнать стоимость до начала лечения?', 'Да. В каталоге указаны ориентировочные цены. После диагностики мы распишем стоимость каждого этапа и согласуем её с вами. Если в процессе понадобится дополнительная процедура, сначала обсудим её.'],
    ['Что делать, если я боюсь лечить зубы?', 'Расскажите о тревоге перед осмотром. Можно начать со знакомства, обсудить варианты обезболивания и договориться о паузах. Лечение не обязательно начинать в день консультации.'],
    ['Можно начать лечение в день консультации?', 'Это зависит от результатов осмотра, необходимой подготовки и расписания врача. При записи скажите, что хотите совместить консультацию и лечение, чтобы администратор предусмотрел больше времени.']
  ]
  $('.answers').innerHTML=faq.map(([q,a])=>`<details name="help"><summary>${q} ${icon('more')}</summary><p>${a}</p></details>`).join('')
  const header = $('#topbar'), hamburger = $('#hamburger'), dropdown = $('#s-list'), toggle = $('#s-menu')
  function openDrop(open){
    dropdown.hidden=!open
    toggle.setAttribute('aria-expanded',open)
  }
  function mobile(open){
    header.classList.toggle('unfold',open)
    hamburger.setAttribute('aria-expanded',open)
    openDrop(false)
  }
  dropdown.innerHTML='<a href="#services">Все направления</a>'+services.map(({name},i)=>`<button data-care="${i}">${name}</button>`).join('')
  toggle.onclick=()=>openDrop(dropdown.hidden)
  hamburger.onclick=()=>mobile(!header.classList.contains('unfold'))
  document.addEventListener('keydown',e=>{if(e.key==='Escape')mobile(false)})

  function swipe(el,callback){
    let start
    el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
    el.addEventListener('touchend',e=>{
      const end=e.changedTouches[0], dx=start.clientX-end.clientX
      if(Math.abs(dx)>55 && Math.abs(dx)>1.65*Math.abs(start.clientY-end.clientY))callback(Math.sign(dx))
    })
  }
  const coverSlides = [
    ['Эстетика','вашей улыбки','Лечение, имплантация и эстетическая стоматология','в камерной клинике в Хамовниках.'],
    ['Точность','в деталях','Рассматриваем зуб под микроскопом и показываем','вам на экране то, что видит врач.'],
    ['Время','для себя','На первой встрече можно просто поговорить','с врачом и задать все важные для вас вопросы.']
  ]
  let current=0
  function goSlide(step){
    current=(current+step+3)%3
    const [main,italic,p1,p2]=coverSlides[current]
    $$('.stage img').forEach((el,i)=>el.classList.toggle('current',i===current))
    $('.stage').classList.toggle('alt',current!==0)
    $('.counter span').textContent=num(current)
    $('.counter i').style.transform='translateX('+current*100+'%)'
    $('#caption').innerHTML=`<h1>${main}<br><em>${italic}</em></h1><p>${p1}<br class="desk"> ${p2}</p>`
    if(!reduced.matches) $('#caption').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:700,easing:'ease-out'})
  }
  $$('.pagination button').forEach((b,i)=>b.onclick=()=>goSlide(i?1:-1))
  swipe($('.cover'),goSlide)

  const ribbon=$('.ribbon'),rail=$('.rail div')
  ribbon.innerHTML=services.map(({name,price},i)=>`
    <button class="care" data-care="${i}">
    <span class="object"><img src="care${i}.webp" alt="" loading="lazy"><span class="round">${icon('ne')}</span></span>
    <strong>${name}</strong><small>от ${toRub(price)}</small>
    </button>`).join('')
  function railUpdate(){
    let ratio=ribbon.clientWidth / ribbon.scrollWidth
    rail.style.width=ratio*100+'%'
    rail.style.transform='translateX('+(100*ribbon.scrollLeft/ribbon.clientWidth)+'%)'
  }
  ribbon.addEventListener('scroll',railUpdate,{passive:true})
  window.addEventListener('resize',railUpdate)
  railUpdate()
  $$('.service-nav .round').forEach((b,i)=>b.onclick=()=>{
    const width=ribbon.children[1].offsetLeft-ribbon.children[0].offsetLeft
    const pos=ribbon.scrollLeft, end=ribbon.scrollWidth-ribbon.clientWidth
    const next=i?pos>=end-2?0:pos+width:pos<=2?end:pos-width
    ribbon.scrollTo({left:next,behavior:reduced.matches?'instant':'smooth'})
  })

  const modal=$('#sheet'), panel=$('#sheet-content')
  let timer=0, tourIndex=0, autoplay=false
  function show(markup,cls){
    clearTimeout(timer)
    modal.className=cls
    panel.innerHTML=markup
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
    $('.exit',modal).focus({preventScroll:true})
  }
  modal.addEventListener('click',e=>{if(e.target===modal || e.target.closest('.exit')) modal.close()})
  modal.addEventListener('close',()=>{clearTimeout(timer);panel.innerHTML=''})
  function serviceView(i){
    const s=services[i], doctor=window.eliaDoctors[s.doctor]
    show(`<div class="detail-grid">
      <img class="detail-art" src="care${i}.webp" alt="">
      <div class="detail-body">
      <div class="kicker">Услуги · ${num(i)}</div>
      <h2 id="sheet-title">${s.name}</h2><p>${s.info}</p>
      <div class="costs">${s.items.map(([label,cost])=>`<div>${label}<b>от ${toRub(cost)}</b></div>`).join('')}</div>
      <div class="doctor-info">${doctor.role} · ${doctor.name}</div>
      <button class="pill dark" data-book="${s.name}">Записаться на приём ${icon('ne')}</button>
      <button class="all-cost" data-estimate="${i}">Посчитать стоимость</button><button class="all-cost" data-prices>Все цены</button></div></div>`,'detail')
  }
  function priceView(){
    const options=[{name:'Консультация',items:[['Первичная консультация',3500]]},...services]
    show(`<div class="price-body"><h2 id="sheet-title">Услуги <em>и цены</em></h2>
      <button class="text-btn" data-estimate>Калькулятор лечения ${icon("ne")}</button><p>Окончательную стоимость врач согласует с вами после осмотра.</p>
      <input type="search" placeholder="Поиск по услугам" aria-label="Поиск по услугам">
      <div class="listing"></div></div>`,'price-list')
    const field=$('input',modal), list=$('.listing',modal)
    function filter(){
      const q=field.value.trim().toLowerCase().replaceAll('ё','е')
      list.innerHTML=options.map(({name,items},i)=>{
        const matches=items.filter(([label])=>(name+' '+label).toLowerCase().replaceAll('ё','е').includes(q))
        if(!matches.length)return ''
        return `<div class="family"><h3>${name}</h3>${matches.map(([label,price])=>`<button ${i?'data-care="'+(i-1)+'"':'data-book'}><span>${label}</span><b>${i?'от ':''}${toRub(price)}</b>${icon('ne')}</button>`).join('')}</div>`
      }).join('') || '<p>По вашему запросу ничего не нашлось. Попробуйте другое название.</p>'
    }
    field.oninput=filter
    filter()
  }
  const rooms = [
    ['space1','Ресепшен','Здесь встретим вас и познакомим с клиникой.'],
    ['space2','Гостиная','Можно отдохнуть перед визитом или дождаться близких.'],
    ['studio','Кабинет врача','Естественный свет помогает врачу подобрать оттенок реставрации.'],
    ['space4','Под микроскопом','Оптика позволяет рассмотреть мельчайшие детали зуба.'],
    ['space3','Кабинет у окна','После осмотра вместе обсудим снимки и план лечения.']
  ]
  function runTour(){
    show(`<div class="cinema">
      ${rooms.map(([src,title])=>`<img alt="${title}" src="${src}.webp">`).join('')}
      <div class="frames">${rooms.map(([,title],i)=>`<button data-frame="${i}" aria-label="${title}"><span></span></button>`).join('')}</div>
      <div class="cinema-panel"><div><div class="kicker">ÉLIA &nbsp; / &nbsp; Тур по клинике</div>
      <h2 id="sheet-title"></h2><p></p></div><div class="film-buttons">
      <button class="round back" data-turn="-1" aria-label="Предыдущий кадр">${icon('arr')}</button>
      <button class="round film-state"></button>
      <button class="round" data-turn="1" aria-label="Следующий кадр">${icon('arr')}</button></div></div></div>`,'tour-shell')
    autoplay=!reduced.matches
    $$('.frames button',modal).forEach((b,i)=>b.onclick=()=>renderTour(i))
    $$('[data-turn]',modal).forEach(b=>b.onclick=()=>renderTour(tourIndex+Number(b.dataset.turn)))
    $('.film-state').onclick=()=>{autoplay=!autoplay;renderTour(tourIndex)}
    swipe($('.cinema'),step=>renderTour(tourIndex+step))
    renderTour(0)
  }
  function renderTour(index){
    clearTimeout(timer)
    tourIndex=(index+rooms.length)%rooms.length
    const [,title,desc]=rooms[tourIndex]
    $('#sheet-title').textContent=title
    $('.cinema-panel p').textContent=desc
    $$('.cinema img').forEach((img,i)=>img.classList.toggle('on',i===tourIndex))
    const play=$('.film-state')
    play.innerHTML=autoplay?'<svg class="ic" viewBox="0 0 24 24"><path stroke-width="3" d="M8 5v14M16 5v14"/></svg>':icon('play')
    play.setAttribute('aria-label',autoplay?'Пауза':'Продолжить')
    $$('.frames span').forEach((line,i)=>{
      line.getAnimations?.().forEach(a=>a.cancel())
      line.style.transform='scaleX('+(i<=tourIndex?1:0)+')'
      if(autoplay&&i===tourIndex)line.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:5500})
    })
    if(autoplay)timer=setTimeout(()=>{if(modal.open)renderTour(tourIndex+1)},5500)
  }
  modal.addEventListener('keydown',e=>{
    if(!modal.classList.contains('tour-shell'))return
    if(e.key==='ArrowRight')renderTour(tourIndex+1)
    if(e.key==='ArrowLeft')renderTour(tourIndex-1)
  })
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-care],[data-book],[data-prices],[data-tour]')
    if(!e.target.closest('.drop'))openDrop(false)
    if(!e.target.closest('header')||e.target.closest('a')||action)mobile(false)
    if(!action)return
    if('book' in action.dataset){
      if(modal.open)modal.close()
      window.book(action.dataset.book)
    }else if('care' in action.dataset)serviceView(Number(action.dataset.care))
    else if('prices' in action.dataset)priceView()
    else window.panorama ? window.panorama(runTour) : runTour()
  })

  const stage=$('.stage'), panorama=$('.clinic-view'), pic=$('img',panorama)
  const steps=$$('.steps article'), shots=$$('.walk-photo img')
  const clamp=n=>Math.max(0,Math.min(1,n))
  function position(){
    header.classList.toggle('scrolled',scrollY>45)
    const h=innerHeight
    const centers=steps.map(a=>{let r=a.getBoundingClientRect();return Math.abs(r.top+r.height*.5-h*.5)})
    const on=centers.indexOf(Math.min(...centers))
    steps.forEach((s,i)=>s.classList.toggle('active',i===on))
    shots.forEach((s,i)=>s.classList.toggle('active',i===on))
    if(reduced.matches)return
    if(scrollY<h*2)stage.style.transform='translateY('+scrollY*.26+'px)'
    const bounds=panorama.getBoundingClientRect()
    if(bounds.top<h && bounds.bottom>0){
      const offset=(h-bounds.top)/(h+bounds.height)
      const inset=clamp((bounds.top/h-.18)*1.3)
      panorama.style.clipPath='inset(0 '+(inset*9)+'% round '+(inset*8)+'px)'
      pic.style.transform='translateY('+((offset-.5)*14)+'%)'
    }
  }
  position()
  window.addEventListener('scroll',position,{passive:true})
  window.addEventListener('resize',position)
  document.fonts.ready.then(position)
  if(!reduced.matches){
    const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return
      if(target.getBoundingClientRect().top>innerHeight*.44)
        target.animate([{opacity:0,transform:'translateY(36px)'},{opacity:1,transform:'translateY(0)'}],{duration:880,delay:target.classList.contains('care')?100*([ ...target.parentNode.children ].indexOf(target)%3):0,easing:'cubic-bezier(.15,.55,.3,1)',fill:'backwards'})
      observer.unobserve(target)
    }),{threshold:.04})
    $$('.section-title,.care,.clinic-intro>*,.staff-heading,.staff-card,#faq>* ,#contacts .wrap').forEach(el=>observer.observe(el))
  }
})()
