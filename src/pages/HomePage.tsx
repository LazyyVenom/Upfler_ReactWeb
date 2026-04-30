import LandingNavBar from "../components/HomePage/LandingNavBar";
import LandingSection from "../components/HomePage/LandingSection";
// import FeatureSection from "../components/HomePage/FeatureSection";
// import AboutSection from "../components/HomePage/AboutSection";

export function HomePage() {
  return (
    <div className="flex flex-col items-center pt-25 bg-ui-bold">
      <LandingNavBar />
      <section id="landing" className="custombg">
        <LandingSection />
      </section>
      {/* <section id="about">
        <AboutSection />
      </section> */}
      {/* <section id="features">
        <FeatureSection />
      </section> */}
    </div>
  );
}

export default HomePage;
