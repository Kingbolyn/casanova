import { NextRequest, NextResponse } from 'next/server'
import { validateContact, sanitize, singleLine } from '@/lib/validation'
import { checkRateLimit } from '@/lib/rate-limit'
import type { EmailParams } from '@/lib/emailjs'

// ─── Honeypot + minimum time checks ──────────────────────────────────────────

const MIN_SUBMIT_MS = 2000  // reject submissions faster than 2 seconds

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  // 1. Identify client IP for rate limiting
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'

  // 2. Rate limit
  const limit = checkRateLimit(`contact:${ip}`)
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please wait a few minutes before trying again.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    )
  }

  // 3. Parse body
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request.' },
      { status: 400 }
    )
  }

  // 4. Honeypot — bots fill hidden fields, humans leave them empty
  const b = body as Record<string, unknown>
  if (b._honey && String(b._honey).trim() !== '') {
    // Silent accept — don't reveal honeypot to bots
    return NextResponse.json({ success: true })
  }

  // 5. Minimum submission time — reject suspiciously fast submissions
  const loadedAt = typeof b._loadedAt === 'number' ? b._loadedAt : 0
  if (Date.now() - loadedAt < MIN_SUBMIT_MS) {
    return NextResponse.json({ success: true })  // silent accept
  }

  // 6. Validate
  const result = validateContact(body)
  if (!result.ok) {
    return NextResponse.json(
      { success: false, errors: result.errors },
      { status: 422 }
    )
  }

  // 7. Sanitize fields for use in email
  const name    = singleLine(sanitize(b.name))
  const email   = sanitize(b.email)
  const subject = singleLine(sanitize(b.subject))
  const message = sanitize(b.message)
  const timestamp = new Date().toLocaleString('en-NG', {
    timeZone: 'Africa/Lagos',
    dateStyle: 'full',
    timeStyle: 'short',
  })

  // 8. Hand the checked message back for the browser to send through EmailJS.
  // Only this response carries `email`, so a silently accepted bot sends nothing.
  const topic = `CasaNova contact: ${subject}`
  const mail: EmailParams = {
    from_name:       name,
    from_email:      email,
    project_type:    topic,
    budget_range:    'Not asked',
    timeline:        'Not asked',
    message,
    subject:         topic,
    submission_date: timestamp,
    form_source:     'CasaNova concept site, contact form',
  }

  return NextResponse.json({ success: true, email: mail })
}

// Reject all other methods
export function GET(): NextResponse {
  return NextResponse.json({ error: 'Method not allowed.' }, { status: 405 })
}
