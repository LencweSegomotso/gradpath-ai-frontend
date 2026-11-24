import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/landing/landingContent';

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  return (
    <div className="lp-accordion">
      {items.map((item) => {
        const isOpen = openQuestion === item.question;
        const panelId = `faq-panel-${item.question.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
        return (
          <div className={`lp-accordion-item${isOpen ? ' open' : ''}`} key={item.question}>
            <button type="button" className="lp-accordion-trigger" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpenQuestion(isOpen ? null : item.question)}>
              <span>{item.question}</span>
              <ChevronDown size={20} aria-hidden="true" />
            </button>
            <div className="lp-accordion-panel" id={panelId} role="region" hidden={!isOpen}>
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
