import { useEffect } from 'react'
import { CloseIcon } from './Icons.jsx'

export default function LightboxModal({ images = [], activeIndex, onClose, onChangeIndex }) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < images.length

  useEffect(() => {
    if (!isOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % images.length)
      if (event.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + images.length) % images.length)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, activeIndex, images.length, onClose, onChangeIndex])

  if (!isOpen) return null
  const current = images[activeIndex]

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={current.title || current.alt || 'Image gallery preview'}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="lightbox-dialog">
        <button
          type="button"
          className="lightbox-close"
          aria-label="Close image viewer"
          onClick={onClose}
        >
          <CloseIcon className="icon-md" />
        </button>

        {images.length > 1 && (
          <button
            type="button"
            className="lightbox-nav lightbox-prev"
            aria-label="Previous image"
            onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
          >
            ‹
          </button>
        )}

        <figure className="lightbox-figure">
          <img src={current.src} alt={current.alt || current.title || 'Himalayan trail'} />
          {(current.title || current.location || current.caption) && (
            <figcaption>
              <strong>{current.title || current.caption}</strong>
              {current.location && <span>{current.location}</span>}
              <small>{activeIndex + 1} / {images.length}</small>
            </figcaption>
          )}
        </figure>

        {images.length > 1 && (
          <button
            type="button"
            className="lightbox-nav lightbox-next"
            aria-label="Next image"
            onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
          >
            ›
          </button>
        )}
      </div>
    </div>
  )
}
