import { redirect } from 'next/navigation'

// Signed-in users start in their Inbox; signed-out users get the landing
// page from the root layout whatever the URL.
export default function Home() {
  redirect('/summaries')
}
