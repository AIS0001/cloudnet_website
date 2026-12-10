// schema.org data for search engines and AI assistants. "<" is escaped so text can never close the script tag.
const JsonLd = ({ data }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
)

export const BusinessData = ({ site }) => {
  const { company, entity, seo } = site
  const g = seo.global
  if (!company && !entity.description && !g.streetAddress) return null
  const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && (!Array.isArray(v) || v.length)))
  const lat = g.lat || company?.lat
  const lng = g.lng || company?.lng
  return (
    <JsonLd data={clean({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: g.businessName || entity.name || company?.company || 'CloudNet Softwares',
      description: entity.description || g.defaultDescription,
      url: window.location.origin,
      image: `${window.location.origin}/logo.png`,
      telephone: g.phone || company?.phone,
      email: g.email || company?.email,
      priceRange: g.priceRange,
      address: clean({
        '@type': 'PostalAddress',
        streetAddress: g.streetAddress || company?.address,
        addressLocality: g.locality || 'Pattaya',
        addressRegion: g.region || 'Chonburi',
        postalCode: g.postalCode,
        addressCountry: 'TH',
      }),
      geo: lat && lng ? { '@type': 'GeoCoordinates', latitude: Number(lat), longitude: Number(lng) } : null,
      sameAs: [...new Set([...g.sameAs.split('\n'), company?.facebookUrl].filter(Boolean))],
    })} />
  )
}

export const FaqSection = ({ faqs }) => {
  if (!faqs.length) return null
  return (
    <section className="py-16 bg-gray-50" aria-labelledby="faq-heading">
      <div className="max-w-3xl mx-auto px-4">
        <h2 id="faq-heading" className="text-3xl font-bold text-gray-900 text-center mb-8">Frequently asked questions</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.id} className="bg-white border border-gray-200 rounded-xl p-5 group">
              <summary className="font-semibold text-gray-900 cursor-pointer">{f.question}</summary>
              <p className="mt-3 text-gray-600 whitespace-pre-line">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
      }} />
    </section>
  )
}
