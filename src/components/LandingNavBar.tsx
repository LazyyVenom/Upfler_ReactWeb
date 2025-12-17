interface NavElementType {
  title: string;
  outlined?: boolean;
}

function Logo() {
  return (
    <div className="flex row items-center gap-2">
      <img
        src="src/assets/logo_small.png"
        alt="Loa_Logo"
        width={25}
        height={25}
      />
      LoA
    </div>
  );
}

function NavElement({ title, outlined = false }: NavElementType) {
  return <div className={outlined ? "bg-zinc-600 p-1" : ""}>{title}</div>;
}

export default function LandingNavBar() {
  return (
    <div className="top-0 left-0 right-0 fixed z-10">
      <div className="justify-items-center">
        <div className="max-w-3/4 min-w-3/4">
          <div className="flex row justify-between px-5 py-1 mt-2 bg-zinc-400/80 items-center rounded-md">
            <div>
              <Logo />
            </div>
            <div className="flex row justify-end-safe min-w-3/5 items-center gap-5">
              <NavElement title="SignUp" />
              <NavElement title="Login" outlined />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
