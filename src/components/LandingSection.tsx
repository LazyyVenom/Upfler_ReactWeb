import { easeInOut, motion } from "motion/react";

function LandingSection() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: easeInOut }}
    >
      <div className="align-middle flex flex-col items-center">
        <img src="/src/assets/logo_gif.gif" alt="loa_logo" width={250} />
        <div className="text-center text-5xl font-semibold  text-white">
          Lore Of Ambition: Productive Social Media
        </div>
        <div className="text-center max-w-2/3 text-xl text-zinc-400">
          A place for people grow and support others to grow as well. No
          brainrot no shit posting only progress
        </div>
      </div>
    </motion.div>
  );
}

export default LandingSection;
