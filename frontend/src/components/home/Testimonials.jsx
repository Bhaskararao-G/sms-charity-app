import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaPause, FaPlay, FaQuoteLeft } from "react-icons/fa";
import data from "../../data/charityData.json";

const testimonials = data.testimonials;

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotion();
  const isPlaying = autoplay ?? !reducedMotion;

  useEffect(() => {
    if (!isPlaying || hovered || focused) return;

    const interval = setInterval(() => {
      setIndex((previous) => (previous + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [focused, hovered, isPlaying]);

  function selectSlide(nextIndex) {
    setIndex((nextIndex + testimonials.length) % testimonials.length);
    setAutoplay(false);
  }

  return (
    <section id="testimonials" className="home-section" aria-labelledby="testimonials-title">
      <div className="home-wrap">
        <h2 id="testimonials-title">Testimonials</h2>

        <div
          className="home-testimonials"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          <div className="home-testimonials__slides" aria-live={isPlaying ? "off" : "polite"}>
            {testimonials.map(({ name, message, image }, slideIndex) => (
              <div key={name} className="home-testimonial" aria-hidden={slideIndex !== index}>
                <img src={image} alt="" loading="lazy" width="112" height="112" />
                <figure>
                  <FaQuoteLeft className="home-testimonial__quote" aria-hidden="true" />
                  <blockquote lang="te">{message}</blockquote>
                  <figcaption>{name}</figcaption>
                </figure>
              </div>
            ))}
          </div>

          <div className="home-testimonials__controls">
            <button type="button" aria-label="Previous testimonial" onClick={() => selectSlide(index - 1)}>
              <FaChevronLeft aria-hidden="true" />
            </button>
            {testimonials.map(({ name }, slideIndex) => (
              <button
                key={name}
                type="button"
                className="home-testimonials__dot"
                aria-label={`Show testimonial from ${name}`}
                aria-current={slideIndex === index ? "true" : undefined}
                onClick={() => selectSlide(slideIndex)}
              />
            ))}
            <button type="button" aria-label="Next testimonial" onClick={() => selectSlide(index + 1)}>
              <FaChevronRight aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={isPlaying ? "Pause testimonials" : "Play testimonials"}
              onClick={() => setAutoplay(!isPlaying)}
            >
              {isPlaying ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
