import { Link } from "react-router-dom";
import Modal from "@/shared/components/Modal/Modal";
import { useModalClose } from "@/shared/components/Modal/modalClose";
import { SECONDARY_NAV_ITEMS } from "@/layout/DashboardLayout/navItems";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";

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
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const close = useModalClose(onClose);

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {SECONDARY_NAV_ITEMS.map((item) => (
        <Link
          key={item.link}
          to={item.link}
          onClick={close}
          className="relative flex flex-col items-center justify-center gap-2 aspect-[5/4] rounded-2xl border border-ui-border bg-ui-surface-raised text-ui-text hover:bg-ui-hover active:scale-[0.97] transition"
        >
          <span className="text-xl text-ui-text-secondary">{item.icon}</span>
          <span className="text-xs font-semibold">
            {item.shortTitle ?? item.title}
          </span>
          {item.showUnread && unreadCount > 0 && (
            <span className="absolute top-2 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-ui-accent text-ui-accent-contrast text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

export default MobileMoreSheet;
