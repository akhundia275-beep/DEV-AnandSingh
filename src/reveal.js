// Reveal newly mounted items only when they clear the phone's navigation bar.
export function observeReveals(
  container,
  selector,
  { delay = 0, stagger = 55, threshold = 0, maxDelay = 220 } = {},
) {
  if (!window.IntersectionObserver) return
  const dockHeight = document.querySelector('.dock')?.offsetHeight || 0
  const observer = new IntersectionObserver(
    (entries) => {
      let index = 0
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting || intersectionRatio < threshold) continue
        target.style.setProperty('--delay', Math.min(delay + index++ * stagger, maxDelay) + 'ms')
        target.dataset.reveal = 'shown'
        observer.unobserve(target)
      }
    },
    { rootMargin: '0px 0px -' + dockHeight + 'px 0px', threshold },
  )
  for (const item of container.querySelectorAll(selector)) {
    if (item.dataset.reveal === 'shown') continue
    item.dataset.reveal = 'pending'
    observer.observe(item)
  }
  return () => observer.disconnect()
}
