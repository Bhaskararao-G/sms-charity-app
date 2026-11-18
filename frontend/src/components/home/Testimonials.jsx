import { useState } from "react";
import Carousel from "react-bootstrap/Carousel";
import { useReducedMotion } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaPause, FaPlay, FaQuoteLeft } from "react-icons/fa";
import SButton from "../shared/Button/Button";
import data from "../../data/charityData.json";

const testimonials = data.testimonials;

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotion();
  const isPlaying = autoplay ?? !reducedMotion;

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
          <Carousel
            activeIndex={index}
            onSelect={(nextIndex, event) => {
              if (event) selectSlide(nextIndex);
              else setIndex(nextIndex);
            }}
            controls={false}
            indicators={false}
            slide={false}
            pause={false}
            interval={isPlaying && !hovered && !focused ? 5000 : null}
            className="home-testimonials__slides"
            aria-live={isPlaying ? "off" : "polite"}
          >
            {testimonials.map(({ name, message, image }, slideIndex) => (
              <Carousel.Item key={name} className="home-testimonial" aria-hidden={slideIndex !== index}>
                <img src={image} alt="" loading="lazy" width="112" height="112" />
                <figure>
                  <FaQuoteLeft className="home-testimonial__quote" aria-hidden="true" />
                  <blockquote lang="te">{message}</blockquote>
                  <figcaption>{name}</figcaption>
                </figure>
              </Carousel.Item>
            ))}
          </Carousel>

          <div className="home-testimonials__controls">
            <SButton variant="plain" aria-label="Previous testimonial" onClick={() => selectSlide(index - 1)}>
              <FaChevronLeft aria-hidden="true" />
            </SButton>
            {testimonials.map(({ name }, slideIndex) => (
              <SButton
                key={name}
                variant="plain"
                label={null}
                className="home-testimonials__dot"
                aria-label={`Show testimonial from ${name}`}
                aria-current={slideIndex === index ? "true" : undefined}
                onClick={() => selectSlide(slideIndex)}
              />
            ))}
            <SButton variant="plain" aria-label="Next testimonial" onClick={() => selectSlide(index + 1)}>
              <FaChevronRight aria-hidden="true" />
            </SButton>
            <SButton
              variant="plain"
              aria-label={isPlaying ? "Pause testimonials" : "Play testimonials"}
              onClick={() => setAutoplay(!isPlaying)}
            >
              {isPlaying ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
            </SButton>
          </div>
        </div>
      </div>
    </section>
  );
}
