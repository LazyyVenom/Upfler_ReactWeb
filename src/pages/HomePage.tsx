import LandingNavBar from "../components/HomePage/LandingNavBar";
import LandingSection from "../components/HomePage/LandingSection";
// import FeatureSection from "../components/HomePage/FeatureSection";

export function HomePage() {
  return (
    <div className="flex flex-col items-center pt-25">
      <LandingNavBar />
      <section id="landing" className="custombg">
        <LandingSection />
      </section>
      {/* <section id="features">
        <FeatureSection />
      </section> */}
    </div>
  );
}

export default HomePage;
