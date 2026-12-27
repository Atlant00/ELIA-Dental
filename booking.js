(() => {
  const dialog = document.createElement('dialog')
  dialog.className = 'visit-dialog'
  dialog.setAttribute('aria-labelledby', 'visit-heading')
  document.body.append(dialog)

  const svg = path => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
  const closeIcon = svg('M5 5 19 19M5 19 19 5')
  const chevron = svg('M9 5l7 7-7 7')
  const arrow = svg('M3 12h18m-7-7 7 7-7 7')
  const download = svg('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')
  const dayMs = 86400000
  const pad = n => String(n).padStart(2, '0')
  const dateText = (date, options) => new Date(date).toLocaleDateString('ru-RU', { timeZone: 'UTC', ...options })
  const dayText = date => dateText(date, { day: 'numeric', month: 'long', weekday: 'short' })
  const startOfMonth = d => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)
  const find = sel => dialog.querySelector(sel)
  const times = ['10:00', '11:00', '12:00', '13:30', '15:00', '15:30', '16:00', '17:00']
  const disclaimer = 'Демо-режим. Время условное, заявка не отправляется.'
  let appointments, mode, choice, firstDay, lastDay, day, month, hour, calendarURL

  function clearCalendar() {
    if (calendarURL) URL.revokeObjectURL(calendarURL)
    calendarURL = null
  }

  function display(title, step, body) {
    clearCalendar()
    dialog.innerHTML = `
      <div class="visit-box">
        <div class="visit-tools">
          ${step === 1 ? '<span>ÉLIA</span>' : `<button type="button" class="visit-back">${chevron} Назад</button>`}
          <button type="button" class="visit-close" aria-label="Закрыть окно записи">${closeIcon}</button>
        </div>
        <h2 id="visit-heading" tabindex="-1">${title}</h2>
        ${body}
      </div>`
    find('.visit-close').onclick = () => dialog.close()
    if (step > 1) find('.visit-back').onclick = step === 2 ? choose : schedule
    if (!dialog.open) dialog.showModal()
    find('#visit-heading').focus({ preventScroll: true })
    dialog.scrollTop = 0
  }

  function choose() {
    display('Запись на приём', 1, `
      <div class="visit-modes">
        <button type="button" aria-pressed="${mode === 0}">По услуге</button>
        <button type="button" aria-pressed="${mode === 1}">По врачу</button>
      </div>
      <div class="visit-options"></div>
      <p class="visit-note">${disclaimer}</p>`)
    const tabs = dialog.querySelectorAll('.visit-modes button')
    function options() {
      const list = find('.visit-options')
      tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', mode === i))
      list.innerHTML = appointments[mode].map(item => `
        <button type="button"><span>${item.name}<small>${item.detail}</small></span>${arrow}</button>`).join('')
      list.scrollTop = 0
      list.querySelectorAll('button').forEach((button, i) => {
        button.onclick = () => {
          choice = appointments[mode][i]
          hour = ''
          schedule()
        }
      })
    }
    tabs.forEach((tab, i) => tab.onclick = () => { mode = i; options() })
    options()
  }

  function schedule() {
    display('Дата и время', 2, `
      <div class="visit-summary">${choice.service} · ${choice.doctor}</div>
      <div class="visit-month">
        <button type="button" aria-label="Предыдущий месяц">${chevron}</button>
        <span aria-live="polite"></span>
        <button type="button" aria-label="Следующий месяц">${chevron}</button>
      </div>
      <div class="visit-week" aria-hidden="true">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="visit-days" role="group" aria-label="Дата, для выбора используйте клавиши со стрелками"></div>
      <div class="visit-time-title"><span></span> <small>по Москве</small></div>
      <div class="visit-times" role="group" aria-label="Время по Москве">${times.map(t => `<button type="button" aria-pressed="${t === hour}">${t}</button>`).join('')}</div>
      <button type="button" class="visit-action" ${hour ? '' : 'disabled'}>Подтвердить выбор ${arrow}</button>
      <p class="visit-note">${disclaimer}</p>`)
    const [prev,next] = dialog.querySelectorAll('.visit-month button')
    const slots = dialog.querySelectorAll('.visit-times button')
    const action = find('.visit-action')
    const days = find('.visit-days')
    function highlight() {
      days.querySelectorAll('button').forEach(b => {
        const selected = +b.dataset.time === day
        b.setAttribute('aria-pressed', selected)
        b.tabIndex = selected ? 0 : -1
      })
      find('.visit-time-title span').textContent = dayText(day)
      slots.forEach(b => b.setAttribute('aria-pressed', b.textContent === hour))
      action.disabled = !hour
    }
    function renderMonth() {
      const activeMonth = new Date(month)
      const offset = (activeMonth.getUTCDay()+6)%7
      const nextMonth = Date.UTC(activeMonth.getUTCFullYear(), activeMonth.getUTCMonth()+1, 1)
      prev.disabled = month <= firstDay
      next.disabled = nextMonth > lastDay
      find('.visit-month span').textContent = dateText(month,{ month:'long',year:'numeric' }).replace(/\s*г\.$/, '')
      days.innerHTML = '<span></span>'.repeat(offset)
      for (let date = month; date < nextMonth; date += dayMs) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = new Date(date).getUTCDate()
        b.disabled = date < firstDay || date > lastDay
        b.dataset.time = date
        b.setAttribute('aria-label', dayText(date))
        b.onclick = () => { day = date; hour = ''; highlight() }
        days.append(b)
      }
      highlight()
    }
    function changeMonth(direction) {
      const current = new Date(month)
      month = Date.UTC(current.getUTCFullYear(), current.getUTCMonth()+direction, 1)
      day = Math.max(month, firstDay)
      hour = ''
      renderMonth()
    }
    days.onkeydown = event => {
      const shifts = { ArrowRight:1, ArrowLeft:-1, ArrowUp:-7, ArrowDown:7 }
      const shift = shifts[event.key]
      if (!shift) return
      event.preventDefault()
      const target = day + shift * dayMs
      if (target < firstDay || target > lastDay) return
      day = target
      hour = ''
      const targetMonth = startOfMonth(new Date(day))
      if (month !== targetMonth) {
        month = targetMonth
        renderMonth()
      } else {
        highlight()
      }
      days.querySelector('[aria-pressed="true"]').focus()
    }
    prev.onclick = () => changeMonth(-1)
    next.onclick = () => changeMonth(1)
    slots.forEach(b => b.onclick = () => { hour = b.textContent; highlight() })
    action.onclick = summary
    renderMonth()
  }

  function calendar() {
    const [h,m] = hour.split(':').map(Number)
    const start = day + ((h - 3) * 60 + m) * 60000
    const timestamp = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '')
    const escape = s => s.replace(/[\\;,]/g, c => '\\' + c).replace(/\r?\n/g, '\\n')
    // Calendar content lines are limited to 75 UTF-8 octets.
    const encoder = new TextEncoder()
    const fold = line => {
      let count = 0, out = ''
      for (const char of line) {
        const n = encoder.encode(char).length
        if (count + n > 75) { out += '\r\n '; count = 1 }
        out += char
        count += n
      }
      return out
    }
    const lines = [
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ELIA//Demo//RU','BEGIN:VEVENT',
      'UID:' + Date.now() + '@elia.example',
      'DTSTAMP:' + timestamp(Date.now()),'DTSTART:' + timestamp(start),'DTEND:' + timestamp(start + 3600000),
      'SUMMARY:' + escape('ÉLIA (демо) — ' + choice.service),
      'DESCRIPTION:' + escape(choice.doctor + '. Демонстрация. Реальное время в клинике не забронировано.'),
      'STATUS:TENTATIVE','TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''
    ]
    return URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')], {type:'text/calendar;charset=utf-8'}))
  }

  function summary() {
    display('План визита', 3, `
      <dl class="visit-result">
        <div><dt>Услуга</dt><dd>${choice.service}</dd></div>
        <div><dt>Врач</dt><dd>${choice.doctor}</dd></div>
        <div><dt>Дата</dt><dd>${dayText(day)}</dd></div>
        <div><dt>Время</dt><dd>${hour} по Москве</dd></div>
      </dl>
      <p class="visit-warning">Это пример записи. Время в клинике не забронировано. Можно сохранить напоминание в своём календаре.</p>
      <a class="visit-action" download="ELIA-demo.ics">Скачать для календаря ${download}</a>
      <button type="button" class="visit-done">Готово</button>`)
    calendarURL = calendar()
    find('.visit-action').href = calendarURL
    find('.visit-done').onclick = () => dialog.close()
  }

  dialog.addEventListener('close', clearCalendar)
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })

  window.book = (preferred = '') => {
    const doctors = window.eliaDoctors || []
    const services = Array.isArray(window.services) ? window.services : []
    appointments = [
      services.map(s => {
        const doctor = doctors[s.doctor]?.name || 'Врач клиники'
        return { name:s.name, service:s.name, detail:doctor, doctor }
      }),
      doctors.map(d => ({ name:d.name, service:'Консультация', doctor:d.name, detail:d.role }))
    ]
    if (!appointments[0].some(o => /консультаци/i.test(o.name))) {
      const doctor = doctors[0]?.name || 'Врач клиники'
      appointments[0].unshift({ name:'Консультация', service:'Консультация', doctor, detail:doctor })
    }
    mode = appointments[1].some(o => o.name === preferred) ? 1 : 0
    choice = appointments[mode].find(o => o.name === preferred)
    const now = new Date(Date.now() + 3 * 3600000)
    firstDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()+1)
    lastDay = firstDay + 89*dayMs
    day = firstDay
    month = startOfMonth(new Date(day))
    hour = ''
    choice ? schedule() : choose()
  }
})()
