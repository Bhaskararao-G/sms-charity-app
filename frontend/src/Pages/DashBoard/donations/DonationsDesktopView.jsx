import { Alert, Badge, Card, Form } from "react-bootstrap";
import { FaPlus, FaSearch, FaHandHoldingHeart, FaBuilding, FaUser } from "react-icons/fa";
import SButton from "../../../components/shared/Button/Button";
import STable from "../../../components/shared/Table/STable";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import StatsCards from "../../../components/shared/StatsCards/StatsCards";

export default function DonationsDesktopView(props) {
  const { donations, donationSummary, searchTerm, setSearchTerm, filters, handleFilterChange, error, currentPage, totalPages, totalDonations, setCurrentPage, openAddModal, openEditModal, setPendingStatusChange, handleDownloadReceipt, formatDate, formatAmount, highlightedId, donationColumns } = props;
  return (
    <div className="donations-page donations-desktop-view">
      <div className="donations-header">
        <div>
          <h2 className="donations-title">Donations Management</h2>
          <p className="donations-subtitle">Manage individual and organization donations.</p>
        </div>
        <SButton variant="primary-action" onClick={openAddModal}><FaPlus aria-hidden="true" />Add Donation</SButton>
      </div>
      <StatsCards label="Donation statistics" items={[
        { label: "Total Donations", value: formatAmount(donationSummary.totalAmount), icon: FaHandHoldingHeart },
        { label: "Individual Donations", value: formatAmount(donationSummary.individualAmount), icon: FaUser, tone: "green" },
        { label: "Organization Donations", value: formatAmount(donationSummary.organizationAmount), icon: FaBuilding, tone: "violet" },
      ]} />
      <Card className="donations-card">
        <div className="donation-toolbar">
          <h3 className="donation-section-title">All Donations</h3>
          <div className="donation-toolbar-actions">
            <div className="donation-search"><FaSearch className="donation-search-icon" /><Form.Control type="text" aria-label="Search donations" placeholder="Search donations..." className="donation-search-input" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} /></div>
            <Form.Select aria-label="Filter by status" className="donation-filter" value={filters.status} onChange={(e) => handleFilterChange("status", e.target.value)}><option value="">All Status</option><option value="active">Active</option><option value="archived">Deleted</option></Form.Select>
            <Form.Select aria-label="Filter by donor type" className="donation-filter" value={filters.donorType} onChange={(e) => handleFilterChange("donorType", e.target.value)}><option value="">All Donors</option><option value="individual">Individual</option><option value="organization">Organization</option></Form.Select>
            <Form.Select aria-label="Filter by payment method" className="donation-filter" value={filters.paymentMethod} onChange={(e) => handleFilterChange("paymentMethod", e.target.value)}><option value="">All Payments</option><option value="cash">Cash</option><option value="upi">UPI</option><option value="bank_transfer">Bank Transfer</option><option value="cheque">Cheque</option></Form.Select>
          </div>
        </div>
        {error && <Alert variant="danger" className="mx-3 mt-3">{error}</Alert>}
        <STable columns={donationColumns} data={donations} rowKey="id" getRowClassName={(donation) => donation.id === highlightedId ? "activity-record-highlight" : undefined} className="donations-table" emptyMessage="No donations found." emptyClassName="donations-empty" aria-label="Donations" />
        <TablePagination page={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} label="Donations pagination" itemsShown={donations.length} totalItems={totalDonations} itemLabel="donations" />
      </Card>
    </div>
  );
}
