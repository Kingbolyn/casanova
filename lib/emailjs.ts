/**
 * Browser-side delivery through EmailJS, using the same service and contact
 * template as the Apex Code Studio site. The template sets Reply-To to
 * `from_email`, so replying to a notification goes to the visitor.
 *
 * The three identifiers are public by design (EmailJS ships them to the
 * browser), but they live in environment variables, not in this public repo.
 */

const SERVICE_ID  = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_CONTACT_TEMPLATE_ID
const PUBLIC_KEY  = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY

const ENDPOINT   = 'https://api.emailjs.com/api/v1.0/email/send'
const TIMEOUT_MS = 15_000

/** Variables the shared contact template understands. */
export interface EmailParams {
  from_name:       string
  from_email:      string
  project_type:    string
  budget_range:    string
  timeline:        string
  message:         string
  subject:         string
  submission_date: string
  form_source:     string
}

/** Resolves true only when EmailJS confirms it accepted the message. */
export async function sendEmail(params: EmailParams): Promise<boolean> {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    console.error('[emailjs] Missing EmailJS environment variables.')
    return false
  }

  try {
    const res = await fetch(ENDPOINT, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        service_id:      SERVICE_ID,
        template_id:     TEMPLATE_ID,
        user_id:         PUBLIC_KEY,
        template_params: params,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) console.error('[emailjs] Send refused:', res.status)
    return res.ok
  } catch (err) {
    console.error('[emailjs] Send failed:', err)
    return false
  }
}
