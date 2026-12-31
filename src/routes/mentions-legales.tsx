import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { StaticPage, pageHead } from '../components/StaticPage'
import { html } from '../content/mentions'

const SCRIPTS: string[] = []

export const Route = createFileRoute('/mentions-legales')({
  staticData: page('pg_a54f8d0e1c96'),
  head: () =>
    pageHead({
      title: "Mentions légales | Get Misoft",
      desc: "Identification de l’éditeur, utilisation du site et informations relatives à la vente.",
      css: ["style.css", "notice.css", "legal.css"],
    }),
  component: () => <StaticPage html={html} bodyClass="notice-body" scripts={SCRIPTS} />,
})
