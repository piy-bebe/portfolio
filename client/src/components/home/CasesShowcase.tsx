'use client';

import { useState } from 'react';
import CaseNames from './CaseNames';
import CaseSlider, { type ShowcaseCase } from './CaseSlider';

export default function CasesShowcase({ cases }: { cases: ShowcaseCase[] }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(cases[0]?.slug ?? null);

  return (
    <>
      <CaseNames cases={cases} onActivate={setActiveSlug} />
      <CaseSlider cases={cases} activeSlug={activeSlug} />
    </>
  );
}
