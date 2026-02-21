interface SideBarElementProp {
  title: string;
  link: string;
}

function SideBarElement({ title, link }: SideBarElementProp) {
  return (
    <a href={link}>
      <div className="flex w-full row items-center gap-2 text-white text-lg justify-center border py-1.5">
        {title}
      </div>
    </a>
  );
}

export default SideBarElement;
