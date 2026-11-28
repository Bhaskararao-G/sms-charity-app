import { FaCheckCircle, FaUsers } from "react-icons/fa";
import StatsCards from "../../../components/shared/StatsCards/StatsCards";

export default function MembersStats({ totalMembers, permanentIdsCompletedCount, contributionYear }) {
  return (
    <StatsCards label="Member statistics" items={[
      { label: "Total Members", value: totalMembers, icon: FaUsers },
      {
        label: `Permanent IDs completed (${contributionYear})`,
        value: permanentIdsCompletedCount ?? "—",
        icon: FaCheckCircle,
        tone: "green",
      },
    ]} />
  );
}
