import LandingNavBar from "../components/LandingNavBar";

function TempComponent() {
  return (
    <div className="text-white bg-black">
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
      <div>Lalu Yadav Lalu Yadav Lalu Yadav</div>
    </div>
  );
}

export function HomePage() {
  return (
    <div>
      <LandingNavBar />
      <TempComponent />
      <TempComponent />
      <TempComponent />
      <TempComponent />
      <TempComponent />
    </div>
  );
}

export default HomePage;
