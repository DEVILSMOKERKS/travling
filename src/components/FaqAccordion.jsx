import { useEffect, useRef, useState } from 'react'
import Button from './Button.jsx'
import { WhatsAppIcon } from './Icons.jsx'
import { buildWhatsAppUrl } from '../config/siteConfig.js'
import { FAQ_CATEGORIES, faqsData } from '../data/faqs.js'

export default function FaqAccordion({
  items,
  limit,
  showCategories = false,
  showViewAll = false,
  includeSchema = false,
}) {
  const sourceItems = items && items.length ? items : faqsData
  const [activeCategory, setActiveCategory] = useState('All')
  const [openId, setOpenId] = useState(() => sourceItems[0]?.id ?? null)
  const buttonRefs = useRef([])
  const tabRefs = useRef([])

  const filteredItems = showCategories && activeCategory !== 'All'
    ? sourceItems.filter((item) => item.category === activeCategory)
    : sourceItems

  const visibleItems = limit ? filteredItems.slice(0, limit) : filteredItems

  useEffect(() => {
    if (!includeSchema) return undefined
    const scriptId = 'faqpage-jsonld'
    let script = document.getElementById(scriptId)
    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: sourceItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    }
    script.textContent = JSON.stringify(schema)
    return () => {
      const existing = document.getElementById(scriptId)
      if (existing) existing.remove()
    }
  }, [includeSchema, sourceItems])

  const handleKeyDown = (event, index) => {
    const count = visibleItems.length
    if (!count) return
    let targetIndex = null
    if (event.key === 'ArrowDown') targetIndex = (index + 1) % count
    else if (event.key === 'ArrowUp') targetIndex = (index - 1 + count) % count
    else if (event.key === 'Home') targetIndex = 0
    else if (event.key === 'End') targetIndex = count - 1

    if (targetIndex !== null) {
      event.preventDefault()
      buttonRefs.current[targetIndex]?.focus()
    }
  }

  const selectCategory = (category) => {
    setActiveCategory(category)
    const first = category === 'All'
      ? sourceItems[0]
      : sourceItems.find((item) => item.category === category)
    setOpenId(first?.id ?? null)
  }

  const handleTabKeyDown = (event, index) => {
    const count = FAQ_CATEGORIES.length
    let nextIdx = null
    if (event.key === 'ArrowRight') nextIdx = (index + 1) % count
    else if (event.key === 'ArrowLeft') nextIdx = (index - 1 + count) % count
    else if (event.key === 'Home') nextIdx = 0
    else if (event.key === 'End') nextIdx = count - 1

    if (nextIdx !== null) {
      event.preventDefault()
      selectCategory(FAQ_CATEGORIES[nextIdx])
      tabRefs.current[nextIdx]?.focus()
    }
  }

  return (
    <div className="faq-module">
      {showCategories && (
        <div className="faq-tabs" role="tablist" aria-label="FAQ categories">
          {FAQ_CATEGORIES.map((category, idx) => (
            <button
              key={category}
              ref={(el) => { tabRefs.current[idx] = el }}
              type="button"
              role="tab"
              tabIndex={activeCategory === category ? 0 : -1}
              aria-selected={activeCategory === category}
              className={`faq-tab ${activeCategory === category ? 'is-active' : ''}`}
              onClick={() => selectCategory(category)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <div className="faq-accordion">
        {visibleItems.map((faq, index) => {
          const isOpen = openId === faq.id
          const buttonId = `faq-btn-${faq.id}`
          const panelId = `faq-panel-${faq.id}`

          return (
            <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={faq.id}>
              <h3 className="faq-question-heading">
                <button
                  ref={(el) => { buttonRefs.current[index] = el }}
                  id={buttonId}
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId((current) => (current === faq.id ? null : faq.id))}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                >
                  <span className="faq-question-text">
                    {faq.category && <span className="faq-cat-pill">{faq.category}</span>}
                    <span>{faq.question}</span>
                  </span>
                  <span className="faq-plus" aria-hidden="true" />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="faq-panel-wrap"
                hidden={!isOpen}
              >
                <div className="faq-panel-inner">
                  <p>{faq.answer}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="faq-cta-banner">
        <div>
          <strong>Still have questions?</strong>
          <p>Chat directly with our Rishikesh & Dehradun trek team for instant answers.</p>
        </div>
        <div className="faq-cta-actions">
          {showViewAll && (
            <Button variant="secondary" size="md" to="/faqs">
              View all FAQs
            </Button>
          )}
          <Button
            variant="whatsapp"
            size="md"
            href={buildWhatsAppUrl("Hi! I have a question about a Himalayan trek.")}
            target="_blank"
            rel="noreferrer"
          >
            <WhatsAppIcon className="icon-sm" />
            <span>Chat on WhatsApp</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
