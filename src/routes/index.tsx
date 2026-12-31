import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { StaticPage, pageHead } from '../components/StaticPage'
import { html } from '../content/home'

const SCRIPTS = ["/js/app.js", "/js/sections.js"]

export const Route = createFileRoute('/')({
  staticData: page('pg_15ab62fb940e'),
  head: () =>
    pageHead({
      title: "Get Misoft | GMRTS, votre maison connectée",
      desc: "Pilotez vos volets roulants, portails et éclairages compatibles avec la box GMRTS et son application Android. Découvrez les fonctionnalités, la compatibilité et la mise en route.",
      css: ["style.css", "sections.css"],
    }),
  component: () => <StaticPage html={html} bodyClass="" scripts={SCRIPTS} />,
})
