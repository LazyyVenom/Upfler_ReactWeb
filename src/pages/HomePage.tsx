import LandingNavBar from "../components/LandingNavBar";
import LandingSection from "../components/LandingSection";

export function HomePage() {
  return (
    <div className="custombg flex flex-col items-center pt-15">
      <LandingNavBar />
      <section id="landing">
        <LandingSection />
      </section>
      <section id="features">
        
      </section>
    </div>
  );
}

export default HomePage;
