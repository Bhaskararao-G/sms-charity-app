import About from "../../components/home/About.jsx";
import Blog from "../../components/home/Blog.jsx";
import Contact from "../../components/home/Contact.jsx";
import Footer from "../../components/home/Footer.jsx";
import Gallery from "../../components/home/Gallery.jsx";
import Hero from "../../components/home/Hero.jsx";
import HeroContent from "../../components/home/HeroContent.jsx";
import Impact from "../../components/home/Impact.jsx";
import Navbar from "../../components/home/Navbar.jsx";
import Programs from "../../components/home/Programs.jsx";
import Testimonials from "../../components/home/Testimonials.jsx";
import "./Home.css";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="charity-home">
        <Hero>
          <HeroContent />
        </Hero>
        <Impact />
        <About />
        <Programs />
        <Testimonials />
        <Gallery />
        <Blog />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
