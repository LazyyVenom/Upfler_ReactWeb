import { useEffect } from "react";
import HowItWorks from "./sections/HowItWorks";
import FeatureBento from "./sections/FeatureBento";
import AppShowcase from "./sections/AppShowcase";
import OpenSource from "./sections/OpenSource";
import FinalCta from "./sections/FinalCta";

export default function LandingBelowFold() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <>
      <HowItWorks />
      <FeatureBento />
      <AppShowcase />
      <OpenSource />
      <FinalCta />
    </>
  );
}
