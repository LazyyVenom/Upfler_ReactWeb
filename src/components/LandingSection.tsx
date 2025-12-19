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
      </div>
    </motion.div>
  );
}

export default LandingSection;
