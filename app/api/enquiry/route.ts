import { NextRequest, NextResponse } from 'next/server'
import { validateEnquiry, sanitize, singleLine } from '@/lib/validation'
import { checkRateLimit } from '@/lib/rate-limit'
import type { EmailParams } from '@/lib/emailjs'

const MIN_SUBMIT_MS = 2000

export async function POST(req: NextRequest): Promise<NextResponse> {
  // 1. Rate limit per IP
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'

  const limit = checkRateLimit(`enquiry:${ip}`)
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please wait a few minutes before trying again.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    )
  }

  // 2. Parse
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request.' },
      { status: 400 }
    )
  }

  const b = body as Record<string, unknown>

  // 3. Honeypot
  if (b._honey && String(b._honey).trim() !== '') {
    return NextResponse.json({ success: true })
  }

  // 4. Minimum time
  const loadedAt = typeof b._loadedAt === 'number' ? b._loadedAt : 0
  if (Date.now() - loadedAt < MIN_SUBMIT_MS) {
    return NextResponse.json({ success: true })
  }

  // 5. Validate
  const result = validateEnquiry(body)
  if (!result.ok) {
    return NextResponse.json(
      { success: false, errors: result.errors },
      { status: 422 }
    )
  }

  // 6. Sanitize
  const name          = singleLine(sanitize(b.name))
  const email         = sanitize(b.email)
  const phone         = singleLine(sanitize(b.phone))
  const message       = sanitize(b.message)
  const propertyTitle = singleLine(sanitize(b.propertyTitle))
  const propertyId    = singleLine(sanitize(b.propertyId))
  const timestamp     = new Date().toLocaleString('en-NG', {
    timeZone: 'Africa/Lagos',
    dateStyle: 'full',
    timeStyle: 'short',
  })

  // 7. Hand the checked enquiry back for the browser to send through EmailJS.
  // Only this response carries `email`, so a silently accepted bot sends nothing.
  const topic = `CasaNova enquiry: ${propertyTitle}`
  const mail: EmailParams = {
    from_name:       name,
    from_email:      email,
    project_type:    topic,
    budget_range:    'Not asked',
    timeline:        'Not asked',
    message: [
      `Sample home: ${propertyTitle} (${propertyId})`,
      `Phone: ${phone || 'Not provided'}`,
      '',
      message || 'No message written.',
    ].join('\n'),
    subject:         topic,
    submission_date: timestamp,
    form_source:     'CasaNova concept site, property enquiry form',
  }

  return NextResponse.json({ success: true, email: mail })
}

export function GET(): NextResponse {
  return NextResponse.json({ error: 'Method not allowed.' }, { status: 405 })
}
