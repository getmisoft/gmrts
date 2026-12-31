import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { StaticPage, pageHead } from '../components/StaticPage'
import { html } from '../content/notice'

const SCRIPTS = ["/js/notice.js"]

export const Route = createFileRoute('/notice')({
  staticData: page('pg_7c2e91a4d5b3'),
  head: () =>
    pageHead({
      title: "Notice d’utilisation GMRTS | Get Misoft",
      desc: "Notice GMRTS : configuration, télécommandes, état de la box, Wi-Fi, partage, dépannage et sécurité.",
      css: ["style.css", "notice.css"],
    }),
  component: () => <StaticPage html={html} bodyClass="notice-body" scripts={SCRIPTS} />,
})
