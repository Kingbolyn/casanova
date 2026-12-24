import Link from 'next/link'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Heading, Body, Label } from '@/components/ui/Typography'
import { Button } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <Section
      spacing="xl"
      bg="primary"
      className="flex items-center"
      style={{ minHeight: '100dvh' } as React.CSSProperties}
    >
      <Container width="narrow">
        <Label className="block mb-6" style={{ color: 'rgba(255,255,255,0.45)' }}>
          404: Page Not Found
        </Label>
        <Heading as={1} size="h2" color="inverse" className="mb-6">
          This page doesn&apos;t exist.
        </Heading>
        <Body size="lg" className="mb-10" style={{ color: 'rgba(255,255,255,0.55)' }}>
          The property or page you&apos;re looking for may have moved, or the link may be incorrect.
        </Body>
        <Link href="/">
          <Button variant="accent" size="lg">
            Return Home
          </Button>
        </Link>
      </Container>
    </Section>
  )
}
