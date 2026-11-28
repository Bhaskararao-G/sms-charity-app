import { useState, useSyncExternalStore } from "react";
import ConfirmationModal from "../../../components/shared/Modal/ConfirmationModal";
import MemberFormDialog from "./MemberFormDialog";
import MemberViewDialog from "./MemberViewDialog";
import MembersDesktopView from "./MembersDesktopView";
import MembersMobileView from "./MembersMobileView";
import useMembers from "./useMembers";
import "./Members.css";

const mobileQuery = "(width < 768px)";

function subscribeToMobileLayout(onChange) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isMobileLayout() {
  return window.matchMedia(mobileQuery).matches;
}

export default function Members() {
  const model = useMembers();
  const [viewedMember, setViewedMember] = useState(null);
  const isMobile = useSyncExternalStore(subscribeToMobileLayout, isMobileLayout);
  const { pendingStatusChange, setPendingStatusChange, handleArchiveToggle } = model;
  const action = pendingStatusChange?.status === "archived" ? "Restore" : "Archive";

  return (
    <>
      {isMobile
        ? <MembersMobileView model={model} onViewMember={setViewedMember} />
        : <MembersDesktopView model={model} onViewMember={setViewedMember} />}
      <MemberViewDialog member={viewedMember} contributionYear={model.contributionYear}
        onClose={() => setViewedMember(null)} />
      <MemberFormDialog model={model} />
      <ConfirmationModal
        title={`${action} member`}
        message={`Are you sure you want to ${action.toLowerCase()} this member?`}
        action={pendingStatusChange && action}
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={() => {
          setPendingStatusChange(null);
          void handleArchiveToggle(pendingStatusChange);
        }}
      />
    </>
  );
}
