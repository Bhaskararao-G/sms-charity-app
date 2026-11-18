import { motion } from "framer-motion";

export default function Programs() {
  const programs = [
    {
      title: "Food Distribution",
      image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092",
    },
    {
      title: "Education Support",
      image: "https://images.unsplash.com/photo-1588072432836-e10032774350",
    },
    {
      title: "Medical Aid",
      image: "https://images.unsplash.com/photo-1584515933487-779824d29309",
    },
    {
      title: "Blood Donation",
      image: "https://images.unsplash.com/photo-1615461066841-6116e61058f4",
    },
    {
      title: "Disaster Relief",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d",
    },
    {
      title: "Environmental Projects",
      image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6",
    },
    {
      title: "Child Care",
      image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9",
    },
    {
      title: "Community Development",
      image: "https://images.unsplash.com/photo-1521791136064-7986c2920216",
    },
    {
      title: "Free Drinking Water",
      image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285",
    },
  ];

  return (
    <section id="programs" className="py-20 px-6 bg-gray-100">
      <div className="max-w-6xl mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold mb-12"
        >
          Our Programs
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-8">
          {programs.map((program, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.03 }}
              className="relative rounded-2xl overflow-hidden shadow-lg cursor-pointer group"
            >
              {/* Image */}
              <img
                src={program.image}
                alt={program.title}
                className="w-full h-56 object-cover transition-transform duration-500 group-hover:scale-110"
              />

              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition duration-300"></div>

              {/* Title */}
              <div className="absolute bottom-0 left-0 w-full p-4">
                <h3 className="text-white text-xl font-bold">
                  {program.title}
                </h3>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
