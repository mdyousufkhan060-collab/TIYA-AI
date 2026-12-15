// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN: AI-answer SEO "1-2-3"): the home page FAQ as FAQPage schema, so Google's AI
// answers, ChatGPT and other engines can lift a clear answer. Built from the SAME visible FAQ list (Landing.tsx), so the
// schema never says anything the page does not show. Added only while the home page is open; removed when it closes. Own file.
import { useEffect } from 'react';

export function useFaqLd(faq: ReadonlyArray<ReadonlyArray<string>>) {
  useEffect(() => {
    if (typeof document === 'undefined' || !faq.length) return;
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'rose-home-faq-ld';
    el.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.filter((r) => r[0] && r[1]).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    }).replace(/</g, '\\u003c');
    document.getElementById('rose-home-faq-ld')?.remove();
    document.head.appendChild(el);
    return () => el.remove();
  }, [faq]);
}
