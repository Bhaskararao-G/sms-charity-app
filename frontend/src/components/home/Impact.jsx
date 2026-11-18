import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import data from "../../data/charityData.json";

function Counter({ end, prefix = "", suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const increment = end / (duration / 16);

    const counter = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(counter);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(counter);
  }, [end]);

  return (
    <span>
      {prefix}
      {count}
      {suffix}
    </span>
  );
}

export default function Impact() {
  return (
    <section id="impact" className="py-20 bg-gray-100 text-center">
      <motion.h2
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="text-3xl font-bold mb-10"
      >
        Our Impact
      </motion.h2>

      <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
        {/* Lives Helped */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-green-600">
            <Counter end={data.impact.livesHelped} suffix="+" />
          </h3>
          <p>Lives Helped</p>
        </motion.div>

        {/* Donations */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-green-600">
            <Counter end={data.impact.childrenEducated} />
          </h3>
          <p>Children Educated</p>
        </motion.div>

        {/* Projects */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-green-600">
            <Counter end={data.impact.projects} />
          </h3>
          <p>Programs</p>
        </motion.div>

        {/* Volunteers */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-green-600">
            <Counter end={data.impact.volunteers} />
          </h3>
          <p>Volunteers</p>
        </motion.div>
      </div>
    </section>
  );
}
