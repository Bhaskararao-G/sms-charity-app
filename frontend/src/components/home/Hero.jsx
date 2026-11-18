import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const images = [
  "https://images.unsplash.com/photo-1509099836639-18ba1795216d",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  "https://images.unsplash.com/photo-1521791136064-7986c2920216",
];

export default function Hero({ children }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [reducedMotion]);

  return (
    <section id="home" className="home-hero" aria-labelledby="home-title">
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="home-hero__image"
          aria-hidden="true"
          style={{ backgroundImage: `url(${images[index]}?auto=format&fit=crop&w=1920&q=85)` }}
        />
      </AnimatePresence>

      {children}
    </section>
  );
}
