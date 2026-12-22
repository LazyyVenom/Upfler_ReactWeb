import { Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { FaUserFriends } from "react-icons/fa";
import Modal from "@/shared/components/Modal/Modal";
import { useModalClose } from "@/shared/components/Modal/modalClose";
import { SECONDARY_NAV_ITEMS } from "@/layout/DashboardLayout/navItems";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";
import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { lazyPage } from "@/shared/utils/lazyPage";

const PeopleFinder = lazyPage(() =>
  import("@/features/social/components/PeopleWithYourInterests").then((m) => ({ default: m.PeopleFinder })),
);

const TILE_CLASS =
  "flex flex-col items-center justify-center gap-2 aspect-[5/4] rounded-2xl border border-ui-border bg-ui-surface-raised text-ui-text hover:bg-ui-hover active:scale-[0.97] transition";

interface MobileMoreSheetProps {
  onClose: () => void;
}

function MobileMoreSheet({ onClose }: MobileMoreSheetProps) {
  const [showPeople, setShowPeople] = useState(false);

  if (showPeople) {
    return (
      <Modal key="people" title="People" onClose={onClose} className="lg:hidden">
        <Suspense fallback={<SkeletonList count={3} lines={1} />}>
          <PeopleFinder />
        </Suspense>
      </Modal>
    );
  }

  return (
    <Modal key="more" title="More" onClose={onClose} className="lg:hidden">
      <MoreLinks onClose={onClose} onOpenPeople={() => setShowPeople(true)} />
      <div className="mt-4 pt-4 border-t border-ui-border">
        <ProfileElement />
      </div>
    </Modal>
  );
}

function MoreLinks({ onClose, onOpenPeople }: MobileMoreSheetProps & { onOpenPeople: () => void }) {
  const close = useModalClose(onClose);

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {SECONDARY_NAV_ITEMS.map((item) => (
        <Link
          key={item.link}
          to={item.link}
          onClick={close}
          className={TILE_CLASS}
        >
          <span className="text-xl text-ui-text-secondary">{item.icon}</span>
          <span className="text-xs font-semibold">{item.title}</span>
        </Link>
      ))}
      <button type="button" onClick={onOpenPeople} className={`${TILE_CLASS} cursor-pointer`}>
        <span className="text-xl text-ui-text-secondary">
          <FaUserFriends />
        </span>
        <span className="text-xs font-semibold">People</span>
      </button>
    </div>
  );
}

export default MobileMoreSheet;
