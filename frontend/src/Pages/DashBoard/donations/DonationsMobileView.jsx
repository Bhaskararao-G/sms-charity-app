import { Badge, Form, Alert } from "react-bootstrap";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaTrashRestore, FaDownload, FaHandHoldingHeart, FaBuilding, FaUser } from "react-icons/fa";
import SButton from "../../../components/shared/Button/Button";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import StatsCards from "../../../components/shared/StatsCards/StatsCards";
import "./DonationsMobileView.css";

function DonationCard({ donation, onEdit, onStatus, onReceipt, formatDate, formatAmount, highlighted }) {
  const archived = donation.status === "archived";
  return (
    <article className={`mobile-donation-card${highlighted ? " activity-record-highlight" : ""}`}>
      <div className="mobile-donation-card-top">
        <div><span className="mobile-donation-receipt">{donation.receiptNumber}</span><h3>{donation.donorName}</h3><small>{donation.donorType}</small></div>
        <Badge bg="" className={`status-badge ${archived ? "status-inactive" : "status-active"}`}>{archived ? "Deleted" : donation.status === "active" ? "Active" : "N/A"}</Badge>
      </div>
      <dl className="mobile-donation-details">
        <div><dt>Amount</dt><dd><strong className="dashboard-record-amount">{formatAmount(donation.amount)}</strong></dd></div>
        <div><dt>Payment</dt><dd>{donation.paymentMethod === "upi" ? "UPI" : (donation.paymentMethod || "").replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}</dd></div>
        <div><dt>Purpose</dt><dd>{donation.purpose || "N/A"}</dd></div>
        <div><dt>Date</dt><dd>{formatDate(donation.donationDate)}</dd></div>
      </dl>
      <div className="mobile-donation-actions">
        <SButton variant="outline-primary" onClick={() => onEdit(donation)}><FaEdit /> Edit</SButton>
        <SButton variant="outline-success" onClick={() => onReceipt(donation)} disabled={!donation.receiptNumber || donation.receiptNumber === "N/A"}><FaDownload /> Receipt</SButton>
        <SButton variant={archived ? "outline-success" : "outline-danger"} onClick={() => onStatus(donation)}>{archived ? <FaTrashRestore /> : <FaTrash />} {archived ? "Activate" : "Delete"}</SButton>
      </div>
    </article>
  );
}

export default function DonationsMobileView(props) {
  const { donations, donationSummary, searchTerm, setSearchTerm, filters, handleFilterChange, error, currentPage, totalPages, totalDonations, setCurrentPage, openAddModal, openEditModal, setPendingStatusChange, handleDownloadReceipt, formatDate, formatAmount, highlightedId } = props;
  return (
    <section className="mobile-donations donations-page">
      <header className="mobile-donations-header"><div className="mobile-donations-heading"><h1>Donations Management</h1><p>Manage individual and organization donations.</p></div><div className="mobile-add-donation-wrap"><SButton variant="primary-action" onClick={openAddModal}><FaPlus aria-hidden="true" /> <span>Add Donation</span></SButton></div></header>
      <div className="mobile-donations-stats">
      <StatsCards label="Donation statistics" items={[
        { label: "Total Donations", value: formatAmount(donationSummary.totalAmount), icon: FaHandHoldingHeart },
        { label: "Individual Donations", value: formatAmount(donationSummary.individualAmount), icon: FaUser, tone: "green" },
        { label: "Organization Donations", value: formatAmount(donationSummary.organizationAmount), icon: FaBuilding, tone: "violet" },
      ]} />
      </div>
      <div className="mobile-donations-list-panel">
        <div className="mobile-donations-toolbar"><h2>All Donations</h2><div className="mobile-donations-search"><FaSearch /><Form.Control type="search" aria-label="Search donations" placeholder="Search donations..." value={searchTerm} onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }} /></div>
          <div className="mobile-donations-filters">
            <Form.Select aria-label="Filter by status" value={filters.status} onChange={e => handleFilterChange("status", e.target.value)}><option value="">All Status</option><option value="active">Active</option><option value="archived">Deleted</option></Form.Select>
            <Form.Select aria-label="Filter by donor type" value={filters.donorType} onChange={e => handleFilterChange("donorType", e.target.value)}><option value="">All Donors</option><option value="individual">Individual</option><option value="organization">Organization</option></Form.Select>
            <Form.Select aria-label="Filter by payment method" value={filters.paymentMethod} onChange={e => handleFilterChange("paymentMethod", e.target.value)}><option value="">All Payments</option><option value="cash">Cash</option><option value="upi">UPI</option><option value="bank_transfer">Bank Transfer</option><option value="cheque">Cheque</option></Form.Select>
          </div>
        </div>
        {error && <Alert variant="danger" className="mx-3 mt-3">{error}</Alert>}
        <div className="mobile-donation-cards">{donations.length ? donations.map(donation => <DonationCard key={donation.id} donation={donation} onEdit={openEditModal} onStatus={setPendingStatusChange} onReceipt={handleDownloadReceipt} formatDate={formatDate} formatAmount={formatAmount} highlighted={donation.id === highlightedId} />) : <p className="mobile-donations-empty">No donations found.</p>}</div>
        <TablePagination page={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} label="Donations pagination" itemsShown={donations.length} totalItems={totalDonations} itemLabel="donations" />
      </div>
    </section>
  );
}
