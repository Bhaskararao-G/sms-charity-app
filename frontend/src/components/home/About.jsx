import Card from "react-bootstrap/Card";
import { FaCompass, FaHandHoldingHeart, FaHeart } from "react-icons/fa";
import data from "../../data/charityData.json";

export default function About() {
  const { history, vision, mission, values } = data.about;

  return (
    <section id="about" className="home-section" aria-labelledby="about-title">
      <div className="home-wrap">
        <div className="home-section__intro">
          <h2 id="about-title">About Us</h2>
          <p>{history}</p>
        </div>

        <div className="home-about-grid">
          <Card as="article" className="home-about-card">
            <FaCompass className="home-about-card__icon" aria-hidden="true" />
            <h3>Vision</h3>
            <p>{vision}</p>
          </Card>
          <Card as="article" className="home-about-card">
            <FaHandHoldingHeart className="home-about-card__icon" aria-hidden="true" />
            <h3>Mission</h3>
            <p>{mission}</p>
          </Card>
          <Card as="article" className="home-about-card">
            <FaHeart className="home-about-card__icon" aria-hidden="true" />
            <h3>Core Values</h3>
            <ul>
              {values.map((value) => <li key={value}>{value}</li>)}
            </ul>
          </Card>
        </div>
      </div>
    </section>
  );
}
