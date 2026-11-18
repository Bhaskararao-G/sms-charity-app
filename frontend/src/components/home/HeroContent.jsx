import { useState, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import data from "../../data/charityData.json";
import { FaHeart } from "react-icons/fa";

export default function HeroContent() {
  const quotes = data.hero.quotes;
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % quotes.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [quotes.length, reducedMotion]);

  return (
    <div className="home-wrap home-hero__content">
      <h1 id="home-title">Special Message<br className="home-hero__break" /> to Society</h1>
      <p>{quotes[index]}</p>
      <a href="#contact" className="home-button home-button--donate">
        <FaHeart aria-hidden="true" />
        Donate Now
      </a>
    </div>
  );
}
