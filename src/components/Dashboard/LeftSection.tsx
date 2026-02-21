import logoSmall from "../../assets/logo_small.png";

function LogoTitle() {
  return (
    <div className="flex w-full h-16 row items-center gap-2 text-white text-xl justify-center border">
      <img src={logoSmall} alt="Loa_Logo" width={35} height={35} />
      Lore Of Ambition
    </div>
  );
}

function LeftSection() {
  return (
    <div className="border border-white h-full">
      <LogoTitle />
      Left SECTION HERE
    </div>
  );
}

export default LeftSection;
