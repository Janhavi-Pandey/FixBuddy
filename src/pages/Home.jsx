import TopBar from "../components/TopBar.jsx";
import Hero from "../components/Hero.jsx";
import StatsBar from "../components/StatsBar.jsx";
import ServicesGrid from "../components/ServicesGrid.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import PromoBanner from "../components/PromoBanner.jsx";
import Footer from "../components/Footer.jsx";

export default function Home() {
  return (
    <>
      <TopBar />
      <Hero />
      <StatsBar />
      <ServicesGrid />
      <HowItWorks />
      <PromoBanner />
      <Footer />
    </>
  );
}
