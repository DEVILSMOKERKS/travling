import { useState } from 'react'
import { StarIcon } from './Icons.jsx'
import { testimonialsData } from '../data/trekCatalog.js'

export default function TestimonialsSlider() {
  const [active, setActive] = useState(0)
  const total = testimonialsData.length

  const prev = () => setActive((idx) => (idx - 1 + total) % total)
  const next = () => setActive((idx) => (idx + 1) % total)

  return (
    <section className="section testimonials-section" aria-labelledby="testimonials-heading">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Verified Trekker Stories</p>
            <h2 id="testimonials-heading">Trusted by thousands on the trail</h2>
          </div>
          <div className="slider-controls">
            <button type="button" className="slider-arrow" onClick={prev} aria-label="Previous testimonial">
              ‹
            </button>
            <button type="button" className="slider-arrow" onClick={next} aria-label="Next testimonial">
              ›
            </button>
          </div>
        </div>

        <div className="testimonials-viewport">
          <div className="testimonials-grid">
            {testimonialsData.map((item, idx) => (
              <article
                key={item.id}
                className={`testimonial-card ${idx === active ? 'is-active' : ''}`}
              >
                <div className="testimonial-stars" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: item.rating }).map((_, starIdx) => (
                    <StarIcon key={starIdx} className="icon-xs" />
                  ))}
                </div>
                <blockquote>“{item.quote}”</blockquote>
                <footer className="testimonial-author">
                  <div className="testimonial-avatar" aria-hidden="true">
                    {item.name.slice(0, 1)}
                  </div>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.trek} · {item.location}</span>
                  </div>
                </footer>
              </article>
            ))}
          </div>
        </div>

        <div className="slider-dots" role="tablist" aria-label="Select testimonial">
          {testimonialsData.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`Show review by ${item.name}`}
              className={`slider-dot ${idx === active ? 'is-active' : ''}`}
              onClick={() => setActive(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
