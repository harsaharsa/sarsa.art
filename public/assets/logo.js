(() => {
  const box = document.getElementById('animation')
  const button = document.getElementById('motion')
  const data = document.getElementById('logo-data')
  if (!box || !button || !data || !window.lottie) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const print = matchMedia('print')
  let paused = reduce.matches
  let visible = true
  if (print.matches) return
  const player = lottie.loadAnimation({
    container: box,
    renderer: 'svg',
    autoplay: false,
    loop: true,
    animationData: JSON.parse(data.textContent || '{}'),
    rendererSettings: {
      viewBoxSize: box.dataset.viewbox,
      preserveAspectRatio: 'xMidYMid meet',
    },
  })
  function update() {
    button.dataset.paused = String(paused)
    button.textContent = paused ? 'Play motion' : 'Pause motion'
    if (paused || document.hidden || !visible || print.matches) player.pause()
    else player.play()
  }
  function ready() {
    if (!box.querySelector('svg')) return
    button.hidden = false
    box.parentElement?.classList.add('ready')
    update()
  }
  if (player.isLoaded) ready()
  else player.addEventListener('DOMLoaded', ready)
  button.addEventListener('click', () => {
    paused = !paused
    update()
  })
  reduce.addEventListener('change', () => {
    paused = reduce.matches
    if (paused) player.goToAndStop(0, true)
    update()
  })
  print.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }).observe(box)
  }
})()
