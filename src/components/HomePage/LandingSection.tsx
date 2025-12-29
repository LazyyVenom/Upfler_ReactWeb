import { easeInOut, motion } from "motion/react";
import { cloneElement, type ReactElement } from "react";
import { FaStickyNote } from "react-icons/fa";
import { FaFireAlt } from "react-icons/fa";
import { PiBookmarkSimpleFill } from "react-icons/pi";
import { FaBoltLightning } from "react-icons/fa6";
import { FaWrench } from "react-icons/fa";
import logoGif from "../../assets/logo_gif.gif";
import type { IconBaseProps } from "react-icons";

type LandingFeatureShowCaseIconData = {
  title: string;
  icon: ReactElement<IconBaseProps>;
  hintText: string;
};

function LandingFeatureShowCaseIcon({
  title,
  icon,
}: LandingFeatureShowCaseIconData) {
  return (
    <div className="flex flex-col text-zinc-200 items-center">
      {cloneElement(icon, {
        size: 20,
      })}
      <div className="pt-4">{title}</div>
    </div>
  );
}

function LandingFeatureShowCase() {
  return (
    <div className="flex flex-row flex-wrap items-center gap-4 sm:gap-10 pb-20 pt-10">
      <LandingFeatureShowCaseIcon
        title="Simple"
        icon={<PiBookmarkSimpleFill />}
        hintText="Hello"
      />
      <LandingFeatureShowCaseIcon
        title="Effective"
        icon={<FaWrench />}
        hintText="Hello"
      />
      <LandingFeatureShowCaseIcon
        title="Motivating"
        icon={<FaFireAlt />}
        hintText="Hello"
      />
      <LandingFeatureShowCaseIcon
        title="Quick"
        icon={<FaBoltLightning />}
        hintText="Hello"
      />
      <LandingFeatureShowCaseIcon
        title="Easy Journal"
        icon={<FaStickyNote />}
        hintText="Hello"
      />
    </div>
  );
}

function LandingSection() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, ease: easeInOut }}
      className="pb-15 pt-20"
    >
      <div className="align-middle flex flex-col items-center">
        <img src={logoGif} alt="loa_logo" width={250} />
        <div className="text-center text-3xl sm:text-5xl font-semibold  text-white pt-6 pb-2">
          Lore Of Ambition
        </div>
        <div className="text-center max-w-2/3 text-xl sm:text-2xl text-zinc-100 py-1">
          Productive Social Media:
        </div>
        <div className="text-center max-w-4/5 text-md sm:text-xl text-zinc-400 pb-5">
          A place for people to grow and support others to grow as well. No
          brainrot no shit posting only progress
        </div>
        <LandingFeatureShowCase />
        <a href="/login">
          <motion.div
            initial={{ scale: 1 }}
            whileHover={{ scale: 1.05 }}
            className="bg-white py-3 px-5 rounded-4xl border-2 border-amber-600 flex flex-row gap-3 items-center text-md"
          >
            Join Our Community <FaFireAlt />
          </motion.div>
        </a>
      </div>
    </motion.div>
  );
}

export default LandingSection;
