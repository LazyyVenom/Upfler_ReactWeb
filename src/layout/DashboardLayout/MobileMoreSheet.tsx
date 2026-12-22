import { Link } from "react-router-dom";
import Modal from "@/shared/components/Modal/Modal";
import { useModalClose } from "@/shared/components/Modal/modalClose";
import { SECONDARY_NAV_ITEMS } from "@/layout/DashboardLayout/navItems";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";

interface MobileMoreSheetProps {
  onClose: () => void;
}

function MobileMoreSheet({ onClose }: MobileMoreSheetProps) {
  return (
    <Modal title="More" onClose={onClose} className="lg:hidden">
      <MoreLinks onClose={onClose} />
      <div className="mt-4 pt-4 border-t border-ui-border">
        <ProfileElement />
      </div>
    </Modal>
  );
}

function MoreLinks({ onClose }: MobileMoreSheetProps) {
  const close = useModalClose(onClose);

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {SECONDARY_NAV_ITEMS.map((item) => (
        <Link
          key={item.link}
          to={item.link}
          onClick={close}
          className="flex flex-col items-center justify-center gap-2 aspect-[5/4] rounded-2xl border border-ui-border bg-ui-surface-raised text-ui-text hover:bg-ui-hover active:scale-[0.97] transition"
        >
          <span className="text-xl text-ui-text-secondary">{item.icon}</span>
          <span className="text-xs font-semibold">{item.title}</span>
        </Link>
      ))}
    </div>
  );
}

export default MobileMoreSheet;
