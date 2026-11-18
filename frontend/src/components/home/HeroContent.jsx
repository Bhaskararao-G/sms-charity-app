import { useState, useEffect } from "react";
import data from "../../data/charityData.json";
import { FaHeart } from "react-icons/fa";

export default function HeroContent() {
  const quotes = data.hero.quotes;
  const [index, setIndex] = useState(0);

  // Auto change quotes
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % quotes.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [quotes.length]);

  return (
    <section className="py-20 bg-white text-center px-6">
      {/* Motivation Quote */}
      <p className="text-xl md:text-2xl font-semibold text-gray-700 max-w-2xl mx-auto transition-all duration-700">
        {quotes[index]}
      </p>

      {/* Donate Button */}
      <button
        onClick={() =>
          document.getElementById("contact")?.scrollIntoView({
            behavior: "smooth",
          })
        }
        className="group mt-8 border-2 border-green-600 bg-white px-8 py-3 
  rounded-full font-semibold text-black flex items-center gap-2 
  mx-auto transition duration-300 
  hover:bg-green-600 hover:text-white cursor-pointer"
      >
        <FaHeart className="text-red-500 group-hover:text-white transition duration-300" />
        Donate Now
      </button>
    </section>
  );
}
