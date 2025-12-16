import { Routes, Route } from "react-router-dom";

function Testing() {
  return <div>Lala Yadav</div>;
}

function Home() {
  return <div>SEEKHU BADE</div>;
}

export default function HomeRoutes() {
  return (
    <Routes>
      <Route path="/lala" Component={Testing}></Route>
      <Route path="/" Component={Home}></Route>
    </Routes>
  );
}
