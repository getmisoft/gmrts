import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { StaticPage, pageHead } from '../components/StaticPage'
import { html } from '../content/confidentialite'

const SCRIPTS: string[] = []

export const Route = createFileRoute('/confidentialite')({
  staticData: page('pg_3b9d41e8c2a7'),
  head: () =>
    pageHead({
      title: "Politique de confidentialité | Get Misoft",
      desc: "Informations relatives aux données personnelles lors de la consultation de ce site.",
      css: ["style.css", "notice.css", "legal.css"],
    }),
  component: () => <StaticPage html={html} bodyClass="notice-body" scripts={SCRIPTS} />,
})
