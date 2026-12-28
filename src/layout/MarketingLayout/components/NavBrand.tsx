import { Link } from "react-router-dom";
import { Brand } from "@/shared/components/Brand";

export function NavBrand({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center h-11 shrink-0">
      <Brand />
    </Link>
  );
}

export default NavBrand;
