import data from "../../data/charityData.json";

export default function Blog() {
  return (
    <section id="blog" className="home-section" aria-labelledby="blog-title">
      <div className="home-wrap">
        <h2 id="blog-title">Our Activities &amp; Updates</h2>
        <ul className="home-updates">
          {data.blog.map(({ title, type, date }) => (
            <li key={title}>
              <article className="home-update">
                <div className="home-update__meta">
                  <span className="home-update__type">{type}</span>
                  <span>{date}</span>
                </div>
                <h3 lang="te">{title}</h3>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
