import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, SearchX } from 'lucide-react';
import { FaqAccordion } from '@/landing/FaqAccordion';
import { FAQ_ITEMS, type FaqCategory } from '@/landing/landingContent';

const CATEGORIES: ('All' | FaqCategory)[] = ['All', 'Getting started', 'Career guidance', 'CV and skills', 'Mentoring'];

export function FaqPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | FaqCategory>('All');

  const visibleItems = useMemo(() => {
    const term = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!term) return true;
      return item.question.toLowerCase().includes(term) || item.answer.toLowerCase().includes(term);
    });
  }, [query, category]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <>
      <section className="lp-page-hero">
        <div className="lp-container lp-narrow">
          <span className="lp-eyebrow">FAQ</span>
          <h1>Frequently asked questions</h1>
          <p>Find answers about GradPath AI, career recommendations, CV analysis, skills gaps and mentoring.</p>
          <label className="lp-search">
            <Search size={18} aria-hidden="true" />
            <span className="lp-visually-hidden">Search questions</span>
            <input type="search" placeholder="Search questions" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <div className="lp-chips" role="group" aria-label="Filter by category">
            {CATEGORIES.map((item) => (
              <button key={item} type="button" className={`lp-chip${category === item ? ' active' : ''}`} aria-pressed={category === item} onClick={() => setCategory(item)}>
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section lp-section-tight">
        <div className="lp-container lp-narrow">
          {visibleItems.length > 0 ? (
            <>
              <p className="lp-result-count" aria-live="polite">{visibleItems.length} {visibleItems.length === 1 ? 'question' : 'questions'}</p>
              <FaqAccordion items={visibleItems} />
            </>
          ) : (
            <div className="lp-empty" role="status">
              <SearchX size={32} aria-hidden="true" />
              <h2>No questions match your search</h2>
              <p>Try different words or clear the filters to see every question.</p>
              <button type="button" className="button secondary" onClick={clearFilters}>Clear search and filters</button>
            </div>
          )}
          <div className="lp-section-footer">
            <p>Still have a question?</p>
            <Link className="lp-text-link" to="/contact">Contact the GradPath AI team <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
