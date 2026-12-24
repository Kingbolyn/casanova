export const BASE_URL = 'https://casanova-pied.vercel.app'
export const SITE_NAME = 'CasaNova'

export function canonical(path: string): string {
  return `${BASE_URL}${path}`
}

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: BASE_URL,
  description:
    'A concept property website designed and built by Apex Code Studio. The homes shown are samples.',
}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: BASE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/search?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
}
