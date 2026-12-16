// The index, individual pages and their neighbours remain ordinary links.
const contents = document.querySelector<HTMLDetailsElement>('#contents')
if (contents) {
  const summary = contents.querySelector('summary')!
  const panel = contents.querySelector<HTMLElement>('.directory')!
  const search = panel.querySelector('input')!
  const empty = panel.querySelector<HTMLElement>('[role=status]')!
  const links = Array.from(panel.querySelectorAll<HTMLAnchorElement>('ol a'))
  const normalize = (value: string) => value.toLowerCase().replaceAll('’', "'").trim()
  const entries = links.map((a) => ({
    name: a.querySelector('.poem-name')!.textContent!,
    text: normalize(a.querySelector('.poem-name')!.textContent + ' ' + a.querySelector('.opening')!.textContent),
  }))
  const poems = Array.from(document.querySelectorAll<HTMLElement>('.grid article'))
  // A collection page already has the complete text. Let a reader find a line
  // they remember, with that line shown in context in place of the opening.
  const verse = poems.map((p) => Array.from(p.querySelectorAll('.stanza p'), (line) => line.textContent!))
  const openings = links.map((a) => a.querySelector<HTMLElement>('.opening')!)
  const original = openings.map((o) => o.textContent!)
  if (poems.length) {
    search.placeholder = 'Find a title or line'
    search.setAttribute('aria-label', 'Find a poem by title or line')
  }
  search.hidden = false

  function filter() {
    const query = normalize(search.value)
    let count = 0
    links.forEach((a, i) => {
      const primary = entries[i].text.includes(query)
      const line = primary ? undefined : verse[i]?.find((s) => normalize(s).includes(query))
      const matches = primary || !!line
      openings[i].textContent = line ?? original[i]
      a.parentElement!.hidden = !matches
      if (matches) count++
    })
    empty.hidden = count !== 0
    panel.scrollTop = 0
  }
  search.addEventListener('input', filter)

  // A toggle event may arrive after the next keystroke. Clear the query
  // synchronously on close so a fast search cannot be lost while opening.
  function closeContents() {
    contents!.open = false
    if (search.value) {
      search.value = ''
      filter()
    }
  }

  summary.addEventListener('click', (e) => {
    e.preventDefault()
    if (contents.open) {
      closeContents()
      return
    }
    contents.open = true
    panel.scrollTop = 0
    const at = links.find((a) => a.hasAttribute('aria-current'))
    if (at) {
      const head = panel.querySelector<HTMLElement>('.directory-head')!.offsetHeight
      const top = at.offsetTop - (panel.clientHeight - head) / 2
      const row = links.find((a) => a.offsetTop >= top)
      panel.scrollTop = Math.max(0, (row ?? at).offsetTop - head - 1)
    }
  })

  contents.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeContents()
      summary.focus()
    }
    if (e.target === search && e.key === 'Enter') {
      e.preventDefault()
      links.find((a) => !a.parentElement!.hidden)?.click()
    }
  })

  contents.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a')) closeContents()
  })

  for (const event of ['pointerdown', 'focusin']) {
    document.addEventListener(event, (e) => {
      if (contents.open && e.target instanceof Node && !contents.contains(e.target)) closeContents()
    })
  }

  if (poems.length) {
    const turn = document.querySelector<HTMLElement>('.turn')!
    const start = document.querySelector<HTMLElement>('.begin')!
    const position = turn.querySelector<HTMLAnchorElement>('.position')!
    const ordinal = turn.querySelector<HTMLElement>('.ordinal')!
    const title = turn.querySelector<HTMLElement>('.title')!
    const prev = turn.querySelector<HTMLAnchorElement>('.prev')!
    const next = turn.querySelector<HTMLAnchorElement>('.next')!
    const header = document.querySelector('header')!
    let shown = -1

    function select(index: number) {
      if (shown === index) return
      if (shown >= 0) links[shown].removeAttribute('aria-current')
      shown = index
      start.hidden = index >= 0
      turn.hidden = index < 0
      if (index < 0) return
      links[index].setAttribute('aria-current', 'location')
      const name = entries[index].name
      position.href = `/poetry/${poems[index].id}/`
      position.setAttribute('aria-label', `${String(index + 1).padStart(2, '0')} / ${poems.length} ${name}, read on its own`)
      ordinal.textContent = String(index + 1).padStart(2, '0')
      title.textContent = name
      title.lang = poems[index].lang
      const n = poems.length
      const before = (index + n - 1) % n
      const after = (index + 1) % n
      prev.href = links[before].hash
      next.href = links[after].hash
      prev.setAttribute('aria-label', `Previous poem, ${entries[before].name}`)
      next.setAttribute('aria-label', `Next poem, ${entries[after].name}`)
    }

    let pending = false
    let scrolled = false
    const mark = () => {
      pending = false
      const y = header.getBoundingClientRect().bottom
      const current = poems.findIndex((el) => el.id === location.hash.slice(1))
      let selected = -1
      let best = Infinity
      for (const [i, el] of poems.entries()) {
        const { top, bottom } = el.getBoundingClientRect()
        if (top > innerHeight * 0.6 || bottom <= y) continue
        // Keep the selected column until the next heading reaches the banner.
        const gap = top <= y + 2 ? 0 : top - y
        if (gap < best || (gap === best && i === current)) {
          best = gap
          selected = i
        }
      }
      if (scrolled && scrollY < 8 && current >= 0) history.replaceState(null, '', location.pathname + location.search)
      else if (selected >= 0 && selected !== current) history.replaceState(null, '', '#' + poems[selected].id)
      select(selected >= 0 ? selected : scrollY < 8 ? -1 : current)
    }

    const schedule = () => {
      if (!pending) {
        pending = true
        requestAnimationFrame(mark)
      }
    }
    window.addEventListener('scroll', () => { scrolled = true; schedule() }, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    window.addEventListener('pageshow', schedule)
    schedule()
  }
}
