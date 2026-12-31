import { useEffect, useRef } from 'react'

export function StaticPage({ html, bodyClass, scripts }: { html: string; bodyClass: string; scripts: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const classes = bodyClass.split(' ').filter(Boolean)
    document.body.classList.add(...classes)
    const el = ref.current
    const added: HTMLScriptElement[] = []
    if (el && el.dataset.ready !== '1') {
      el.dataset.ready = '1'
      for (const src of scripts) {
        const s = document.createElement('script')
        s.src = src
        s.async = false
        document.body.appendChild(s)
        added.push(s)
      }
    }
    return () => {
      document.body.classList.remove(...classes)
      added.forEach((s) => s.remove())
    }
  }, [bodyClass, scripts])
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
}

export function pageHead(o: { title: string; desc: string; css: string[]; theme?: string }) {
  return {
    meta: [
      { title: o.title },
      { name: 'description', content: o.desc },
      { name: 'theme-color', content: o.theme ?? '#0b1415' },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'fr_FR' },
      { property: 'og:site_name', content: 'Get Misoft' },
      { property: 'og:title', content: o.title },
      { property: 'og:description', content: o.desc },
    ],
    links: o.css.map((c) => ({ rel: 'stylesheet', href: '/css/' + c })),
  }
}
