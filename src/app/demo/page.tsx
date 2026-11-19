import DemoJournal from '@/components/DemoJournal'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'WorkProof — demo journal',
  description: 'A read-only sample of the WorkProof journal: entries, skills and streaks.',
}

export default function DemoPage() {
  return <DemoJournal />
}
