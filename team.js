(() => {
  const section = document.getElementById('doctors')
  if (!section) return

  const doctors = window.eliaDoctors = [
    {
      name: 'Елена Соколова',
      role: 'Главный врач, стоматолог-ортопед',
      years: '21 год',
      specialties: 'Керамические виниры, коронки и протезирование на имплантах. Координирует работу команды при комплексном лечении.',
      approach: 'До работы с керамикой я делаю примерку будущей улыбки. Мы смотрим, как она выглядит в движении, когда вы говорите или смеётесь, и вместе уточняем форму зубов.'
    },
    {
      name: 'Марк Власов',
      role: 'Хирург-имплантолог',
      years: '26 лет',
      specialties: 'Имплантация, костная пластика и восстановление контура десны. Планирует операции по трёхмерным снимкам.',
      approach: 'План операции я составляю вместе с ортопедом. Начинаем с того, как будет выглядеть будущий зуб и какую нагрузку он должен выдерживать.'
    },
    {
      name: 'Алина Ким',
      role: 'Ортодонт',
      years: '10 лет',
      specialties: 'Коррекция прикуса с помощью брекетов и элайнеров. Ортодонтическая подготовка к установке виниров и имплантов.',
      approach: 'На консультации мы разбираем несколько сценариев лечения. Я объясняю, как часто нужно приходить на приём и что изменится в повседневной жизни с брекетами или капами.'
    },
    {
      name: 'Павел Орехов',
      role: 'Стоматолог-терапевт',
      years: '14 лет',
      specialties: 'Лечение кариеса и корневых каналов под микроскопом. Художественные реставрации передних зубов.',
      approach: 'Я фотографирую зуб до и после лечения под увеличением. Так можно разглядеть даже мелкие детали и понять, какую часть своих тканей удалось сохранить.'
    }
  ]

  const svg = (line) => `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${line}"/></svg>`
  const diagonal = svg('M5 21 21 5M6 5H21V20')
  const close = svg('M6 6 20 20M6 20 20 6')
  const designs = [
    [9, i => `<ellipse cx="32" cy="32" rx="13" ry="29" transform="rotate(${i * 20} 32 32)"/>`],
    [8, i => `<ellipse cx="32" cy="${10 + 6.25 * i}" rx="${25 - i * .85}" ry="7" />`],
    [8, i => `<path d="M${3 + 2.4 * i} 12 Q${3 + 2.4 * i} 56 32 56 T${61 - 2.4 * i} 12 Q32 ${-4 + i * 6} ${3 + 2.4 * i} 12Z"/>`],
    [12, i => `<ellipse cx="32" cy="19" rx="10" ry="16" transform="rotate(${i * 30} 32 32)"/>`]
  ]
  function emblem(index) {
    const [count, render] = designs[index]
    return `<svg class="staff-emblem" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">${Array.from({length:count}, (_,i) => render(i)).join('')}</svg>`
  }

  section.setAttribute('aria-labelledby', 'staff-heading')
  section.innerHTML = `
    <div class="staff-heading">
      <h2 id="staff-heading">Врачи <em>клиники</em></h2>
      <p>Если для лечения нужны несколько специалистов, они вместе изучают снимки и составляют единый план. На каждом этапе вы знаете, кто ведёт ваш случай.</p>
    </div>
    <div class="staff-list">
      ${doctors.map((d,i) => `<button class="staff-card" type="button" aria-haspopup="dialog">
        ${emblem(i)}
        <span class="staff-name">${d.name}</span>
        <span class="staff-role">${d.role}</span>
        <span class="staff-more">${diagonal}</span>
      </button>`).join('')}
    </div>`

  const list = section.querySelector('.staff-list')
  const profile = document.createElement('dialog')
  profile.className = 'staff-dialog'
  profile.setAttribute('aria-labelledby', 'staff-title')
  document.body.append(profile)
  profile.addEventListener('click', e => {
    if (e.target === profile) profile.close()
  })
  Array.from(list.children).forEach((card, i) => {
    const d = doctors[i]
    card.onclick = () => {
      profile.innerHTML = `
        <article class="staff-profile">
          <button type="button" class="staff-close" aria-label="Закрыть">${close}</button>
          <div class="staff-bio">
            <p class="staff-experience">${emblem(i)} Стаж ${d.years}</p>
            <h3 id="staff-title">${d.name}</h3>
            <p class="staff-role">${d.role}</p>
            <p class="staff-description">${d.specialties}</p>
            <blockquote>«${d.approach}»</blockquote>
            <button type="button" class="staff-book">Записаться к врачу ${diagonal}</button>
          </div>
        </article>`
      profile.querySelector('.staff-close').onclick = () => profile.close()
      profile.querySelector('.staff-book').onclick = () => {
        profile.close()
        window.book(d.name)
      }
      profile.showModal()
      profile.scrollTop = 0
    }
  })
})()
