import logoSmall from "../../assets/logo_small.png";

type NavElementType = {
  title: string;
  outlined?: boolean;
  link: string;
};

function Logo() {
  return (
    <div className="flex row items-center gap-2 text-white text-2xl">
      <img src={logoSmall} alt="Loa_Logo" width={50} height={50} />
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
            ? "text-black py-1 px-4 bg-white rounded-2xl text-xl"
            : "text-zinc-400 text-xl"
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
            <div className="row justify-end-safe min-w-3/5 items-center gap-5 hidden md:flex">
              <NavElement title="Features" link="#features" />
              <NavElement title="About" link="#about" />
              <NavElement title="Pricing" link="#pricing" />
              <NavElement title="Join" outlined link="/login" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
