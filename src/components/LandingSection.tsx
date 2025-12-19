import { easeInOut, motion } from "motion/react";
import type { ReactElement } from "react";
import { FaAccessibleIcon } from "react-icons/fa";
import logoGif from "../assets/logo_gif.gif";

type LandingFeatureShowCaseIconData = {
  title: string;
  icon: ReactElement;
};

function LandingFeatureShowCaseIcon({
  title,
  icon,
}: LandingFeatureShowCaseIconData) {
  return (
    <div className="flex flex-col text-zinc-200 min-h-72 pt-12 items-center">
      <div>{icon}</div>
      <div>{title}</div>
    </div>
  );
}

function LandingFeatureShowCase() {
  return (
    <div className="flex flex-row gap-10">
      <LandingFeatureShowCaseIcon title="Hello" icon={<FaAccessibleIcon />} />
      <LandingFeatureShowCaseIcon title="Hello" icon={<FaAccessibleIcon />} />
      <LandingFeatureShowCaseIcon title="Hello" icon={<FaAccessibleIcon />} />
      <LandingFeatureShowCaseIcon title="Hello" icon={<FaAccessibleIcon />} />
      <LandingFeatureShowCaseIcon title="Hello" icon={<FaAccessibleIcon />} />
    </div>
  );
}

function LandingSection() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, ease: easeInOut }}
    >
      <div className="align-middle flex flex-col items-center">
        <img src={logoGif} alt="loa_logo" width={250} />
        <div className="text-center text-5xl font-semibold  text-white pt-6 pb-2">
          Lore Of Ambition
        </div>
        <div className="text-center max-w-2/3 text-2xl text-zinc-100 py-1">
          Productive Social Media:
        </div>
        <div className="text-center max-w-4/5 text-xl text-zinc-400 pb-5">
          A place for people to grow and support others to grow as well. No
          brainrot no shit posting only progress
        </div>
        <LandingFeatureShowCase />
      </div>
    </motion.div>
  );
}

export default LandingSection;
