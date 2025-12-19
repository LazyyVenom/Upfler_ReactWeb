import logoSmall from "./assets/logo_small.png";

type NavElementType = {
  title: string;
  outlined?: boolean;
  link: string;
};

function Logo() {
  return (
    <div className="flex row items-center gap-2 text-white">
      <img
        src={logoSmall}
        alt="Loa_Logo"
        width={25}
        height={25}
      />
      Lore Of Ambition
    </div>
  );
}

function NavElement({ title, outlined = false, link }: NavElementType) {
  return (
    <a href={link}>
      <div
        className={
          outlined
            ? "text-black py-0.5 px-2 bg-white rounded-xl text-sm"
            : "text-zinc-400 text-sm"
        }
      >
        {title}
      </div>
    </a>
  );
}

export default function LandingNavBar() {
  return (
    <div className="top-0 left-0 right-0 fixed z-10">
      <div className="justify-items-center">
        <div className="min-w-full max-w-full md:max-w-3/4 md:min-w-3/4">
          <div className="flex row justify-between px-5 py-2 mt-2 bg-black/30 backdrop-blur-sm items-center rounded-2xl">
            <div>
              <Logo />
            </div>
            <div className="flex row justify-end-safe min-w-3/5 items-center gap-5">
              <NavElement title="Features" link="#features" />
              <NavElement title="About" link="#about" />
              <NavElement title="Join" outlined link="/login" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
