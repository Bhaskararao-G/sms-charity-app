import { Badge, Card } from "react-bootstrap";
import data from "../../data/charityData.json";

export default function Blog() {
  return (
    <section id="blog" className="home-section" aria-labelledby="blog-title">
      <div className="home-wrap">
        <h2 id="blog-title">Our Activities &amp; Updates</h2>
        <ul className="home-updates">
          {data.blog.map(({ title, type, date }) => (
            <li key={title}>
              <Card as="article" className="home-update">
                <div className="home-update__meta">
                  <Badge bg="" className="home-update__type">{type}</Badge>
                  <span>{date}</span>
                </div>
                <h3 lang="te">{title}</h3>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
