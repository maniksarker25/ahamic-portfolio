import React from 'react';
import { Section, SectionHeading } from '../shared/Section';
import { FAQList } from './FAQList';
import { getPublished } from '@/lib/data';

export async function FAQ() {
  const faqs = await getPublished('faqs');
  if (!faqs.length) return null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } }))
  };

  return (
    <Section id="faq" className="scroll-mt-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <SectionHeading eyebrow="FAQ" title="Answers, upfront" />
      <FAQList faqs={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
    </Section>);

}
