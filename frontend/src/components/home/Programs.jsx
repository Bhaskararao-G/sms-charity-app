import Card from "react-bootstrap/Card";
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
    <section id="programs" className="home-section home-section--tinted" aria-labelledby="programs-title">
      <div className="home-wrap">
        <h2 id="programs-title">Our Programs</h2>
        <div className="home-program-grid">
          {programs.map((program) => (
            <Card as="article" key={program.title} className="home-program-card">
              <img
                src={`${program.image}?auto=format&fit=crop&w=720&q=80`}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <h3>{program.title}</h3>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
