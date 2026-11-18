import { useRef, useEffect, useState } from "react";

export default function Gallery() {
  const images = [
    "https://images.unsplash.com/photo-1600891964599-f61ba0e24092",
    "https://images.unsplash.com/photo-1588072432836-e10032774350",
    "https://images.unsplash.com/photo-1584515933487-779824d29309",
    "https://images.unsplash.com/photo-1509099836639-18ba1795216d",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f",
    "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9",
    "https://images.unsplash.com/photo-1501004318641-b39e6451bec6",
    "https://images.unsplash.com/photo-1593113598332-cd288d649433",
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  ];

  const sliderRef = useRef(null);
  const animationRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const slider = sliderRef.current;
    let position = 0;

    const totalWidth = slider.scrollWidth / 2;

    function slide() {
      if (!isPaused) {
        position -= 1; // speed control

        if (Math.abs(position) >= totalWidth) {
          position = 0;
        }

        slider.style.transform = `translate3d(${position}px, 0, 0)`;
      }

      animationRef.current = requestAnimationFrame(slide);
    }

    animationRef.current = requestAnimationFrame(slide);

    return () => cancelAnimationFrame(animationRef.current);
  }, [isPaused]);

  return (
    <section id="gallery" className="py-20 bg-gray-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-12 text-primary">
          Gallery
        </h2>

        <div
          className="overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div ref={sliderRef} className="flex gap-6 will-change-transform">
            {[...images, ...images].map((img, i) => (
              <div
                key={i}
                className="min-w-[300px] h-72 rounded-xl overflow-hidden"
              >
                <img
                  src={img}
                  alt="gallery"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
