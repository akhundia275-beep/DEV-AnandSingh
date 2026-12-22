// Begin the stagger just before cards reach the visible area.
export function observeReveals(
  container,
  selector,
  { delay = 0, stagger = 32, threshold = 0, maxDelay = 110 } = {},
) {
  if (!window.IntersectionObserver) return
  const dockHeight = document.querySelector('.dock')?.offsetHeight || 0
  const observer = new IntersectionObserver(
    (entries) => {
      let index = 0
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting || intersectionRatio < threshold) continue
        const position = target.dataset.position ?? index++
        target.style.setProperty('--delay', Math.min(delay + position * stagger, maxDelay) + 'ms')
        target.dataset.reveal = 'shown'
        observer.unobserve(target)
      }
    },
    { rootMargin: '0px 0px ' + (150 - dockHeight) + 'px 0px', threshold },
  )
  for (const item of container.querySelectorAll(selector)) {
    if (item.dataset.reveal === 'shown') continue
    item.dataset.reveal = 'pending'
    observer.observe(item)
  }
  return () => observer.disconnect()
}
