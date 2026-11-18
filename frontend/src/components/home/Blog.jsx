import data from "../../data/charityData.json";

export default function Blog() {
  const posts = data.blog;

  return (
    <section
      id="blog"
      className="py-24 px-6 bg-gradient-to-b from-green-50 to-white"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          {/* <span className="inline-block bg-green-600 text-white px-4 py-1 rounded-full text-sm font-semibold mb-4 shadow">
            Latest News
          </span> */}
          <h2 className="text-4xl font-bold text-gray-800">
            Our Activities & Updates
          </h2>
        </div>

        {/* Ticker Container */}
        <div className="ticker-container relative h-[420px] overflow-hidden rounded-3xl shadow-xl bg-white border border-green-100">
          {/* Fade Top */}
          <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-white to-transparent z-10 pointer-events-none" />

          {/* Fade Bottom */}
          <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-t from-white to-transparent z-10 pointer-events-none" />

          {/* Scrolling Content */}
          <div className="ticker flex flex-col gap-6 p-8">
            {[...posts, ...posts].map((post, index) => (
              <div
                key={index}
                className="bg-green-50 hover:bg-green-100 p-6 rounded-2xl 
                           transition-all duration-300 
                           hover:shadow-lg hover:scale-[1.02]"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs bg-green-600 text-white px-3 py-1 rounded-full">
                    {post.type}
                  </span>
                  <span className="text-xs text-gray-500">{post.date}</span>
                </div>

                <h3 className="font-semibold text-lg text-gray-800">
                  {post.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
