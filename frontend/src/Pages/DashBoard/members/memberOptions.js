export const emptyMemberFilters = {
  status: "",
  role: "",
  bloodGroup: "",
  permanentIdStatus: "",
};
export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
export const formatYearlyDonation = (amount) => amount === null ? "—" : inr.format(amount);
export const formatMemberStatus = (status) =>
  status ? status.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()) : "N/A";
