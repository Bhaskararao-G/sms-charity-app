import data from "../../data/charityData.json";
import { motion } from "framer-motion";

export default function About() {
  return (
    <section
      id="about"
      className="py-20 px-6 bg-gradient-to-b from-white to-gray-50"
    >
      <div className="max-w-6xl mx-auto text-center">
        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold mb-10"
        >
          About Us
        </motion.h2>

        {/* History */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          viewport={{ once: true }}
          className="mb-12 text-gray-600 max-w-3xl mx-auto"
        >
          {data.about.history}
        </motion.p>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Vision */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -10 }}
            className="p-8 bg-gradient-to-br from-green-50 to-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer"
          >
            <h3 className="font-bold text-lg mb-4 text-green-600">Vision</h3>
            <p className="text-gray-600 hover:text-green-600 transition">
              {data.about.vision}
            </p>
          </motion.div>

          {/* Mission */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            whileHover={{ y: -10 }}
            className="p-8 bg-gradient-to-br from-green-50 to-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer"
          >
            <h3 className="font-bold text-lg mb-4 text-green-600">Mission</h3>
            <p className="text-gray-600 hover:text-green-600 transition">
              {data.about.mission}
            </p>
          </motion.div>

          {/* Core Values */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            viewport={{ once: true }}
            whileHover={{ y: -10 }}
            className="p-8 bg-gradient-to-br from-green-50 to-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer"
          >
            <h3 className="font-bold text-lg mb-4 text-green-600">
              Core Values
            </h3>
            <ul className="space-y-2 text-gray-600">
              {data.about.values.map((value, i) => (
                <li key={i} className="hover:text-green-600 transition">
                  {value}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
