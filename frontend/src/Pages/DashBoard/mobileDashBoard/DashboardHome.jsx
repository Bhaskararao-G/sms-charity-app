import { useSyncExternalStore } from "react";
import DashboardDesktopView from "./DashboardDesktopView";
import DashboardMobileView from "./DashboardMobileView";

const mobileQuery = "(width < 768px)";

function subscribeToMobileLayout(onChange) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getMobileLayout() {
  return window.matchMedia(mobileQuery).matches;
}

export default function DashboardHome() {
  const isMobile = useSyncExternalStore(
    subscribeToMobileLayout,
    getMobileLayout,
    () => false,
  );

  return isMobile ? <DashboardMobileView /> : <DashboardDesktopView />;
}
