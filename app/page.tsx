import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Features } from '@/components/landing/Features';

export default function Home() {
  return (
    <main className="bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Hero />
      <HowItWorks />
      <Features />
    </main>
  );
}
