import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import data from "../../data/charityData.json";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function Testimonials() {
  const testimonials = data.testimonials;
  const [index, setIndex] = useState(0);

  // Auto Slide
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  const nextSlide = () => {
    setIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  return (
    <section id="testimonials" className="py-20 px-6 bg-white">
      <div className="max-w-5xl mx-auto text-center relative">
        <h2 className="text-3xl md:text-4xl font-bold mb-12">Testimonials</h2>

        {/* Slider */}
        {/* Slider */}
        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col md:flex-row items-center justify-center gap-8"
            >
              {/* Image */}
              <img
                src={testimonials[index].image}
                alt={testimonials[index].name}
                className="w-32 h-32 md:w-44 md:h-44 rounded-full object-cover shadow-xl"
              />

              {/* Content */}
              <div className="text-left max-w-xl">
                <p className="text-gray-600 font-bold mb-4 text-lg">
                  "{testimonials[index].message}"
                </p>
                <h4 className="font-bold text-green-600">
                  - {testimonials[index].name}
                </h4>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Left Arrow */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 
           bg-green-600 text-white p-3 rounded-full 
           shadow-lg hover:bg-green-700 
           hover:scale-110 transition-all duration-300 z-10"
          >
            <FaChevronLeft />
          </button>

          {/* Right Arrow */}
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 
           bg-green-600 text-white p-3 rounded-full 
           shadow-lg hover:bg-green-700 
           hover:scale-110 transition-all duration-300 z-10"
          >
            <FaChevronRight />
          </button>
        </div>

        {/* Dots */}
        <div className="flex justify-center mt-8 space-x-3">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`w-3 h-3 rounded-full transition ${
                index === i ? "bg-green-600 scale-125" : "bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
