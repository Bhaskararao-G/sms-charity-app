import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Form,
  Modal,
  Spinner,
  Tab,
  Table,
  Tabs,
} from "react-bootstrap";

import {
  assignCoordinator,
  getProgramCoordinators,
  updateCoordinatorStatus,
} from "../../../services/programCoordinatorService";

import {
  createActivity,
  getProgramActivities,
  updateActivity,
  archiveActivity,
  restoreActivity,
} from "../../../services/programActivityService";

import {
  uploadProgramDocument,
  getProgramDocuments,
  updateProgramDocument,
  archiveProgramDocument,
  restoreProgramDocument,
} from "../../../services/programDocumentService";

import {
  createBeneficiary,
  getProgramBeneficiaries,
  updateBeneficiary,
  archiveBeneficiary,
  restoreBeneficiary,
  activateBeneficiary,
  deactivateBeneficiary,
} from "../../../services/programBeneficiaryService";

import {
  createAllocation,
  getProgramAllocations,
  updateAllocation,
  archiveAllocation,
  restoreAllocation,
} from "../../../services/donationAllocationService";
import { getDonations } from "../../../services/donationService";
import { getMembers } from "../../../services/memberService";

const initialForms = {
  coordinator: {
    coordinatorId: "",
  },
  activity: {
    activityName: "",
    description: "",
    activityDate: "",
    location: "",
    coordinatorId: "",
  },
  document: {
    title: "",
    description: "",
    activityId: "",
    file: null,
  },
  beneficiary: {
    fullName: "",
    age: "",
    gender: "male",
    phone: "",
    email: "",
    address: "",
    education: "",
    occupation: "",
    assistanceDetails: "",
  },
  allocation: {
    donationId: "",
    allocatedAmount: "",
    purpose: "General",
    notes: "",
    allocationDate: "",
  },
};

const getArray = (response, key) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.[key])) return response[key];
  if (Array.isArray(response?.data?.[key])) return response.data[key];
  return [];
};

const ProgramSubmodules = ({ programId }) => {
  const [data, setData] = useState({
    coordinators: [],
    activities: [],
    documents: [],
    beneficiaries: [],
    allocations: [],
  });
  const [donations, setDonations] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [activeTab, setActiveTab] = useState("coordinators");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [editingId, setEditingId] = useState("");

  const [form, setForm] = useState(initialForms);

  const loadData = useCallback(async () => {
    if (!programId) return;

    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      getProgramCoordinators(programId),
      getProgramActivities(programId),
      getProgramDocuments(programId),
      getProgramBeneficiaries(programId),
      getProgramAllocations(programId),
      getMembers({ limit: 100 }),
      getDonations({ limit: 100 }),
    ]);

    const keys = [
      "coordinators",
      "activities",
      "documents",
      "beneficiaries",
      "allocations",
    ];

    const nextData = {};

    results.slice(0, 5).forEach((result, index) => {
      const key = keys[index];

      if (result.status === "fulfilled") {
        nextData[key] = getArray(result.value, key);
      } else {
        nextData[key] = [];
        console.error(`Failed to load ${key}:`, result.reason);
      }
    });

    setData(nextData);

    if (results[5].status === "fulfilled") {
      const memberList = getArray(results[5].value, "members");

      setMembers(
        memberList.filter(
          (member) => member.user && member.user.status === "active",
        ),
      );
    } else {
      setMembers([]);

      console.error("Failed to load members:", results[5].reason);
    }

    if (results[6].status === "fulfilled") {
      setDonations(getArray(results[6].value, "donations"));
    } else {
      setDonations([]);

      console.error("Failed to load donations:", results[6].reason);
    }

    if (results.slice(0, 5).some((result) => result.status === "rejected")) {
      setError("Some program sections could not be loaded.");
    }

    setLoading(false);
  }, [programId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = (type) => {
    setModalType(type);
    setEditingId("");
    setForm(initialForms);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEdit = (type, item) => {
    setModalType(type);
    setError("");
    setSuccess("");

    if (type === "activity") {
      setEditingId(item._id);
      setForm((prev) => ({
        ...prev,
        activity: {
          activityName: item.activityName || "",
          description: item.description || "",
          activityDate: item.activityDate ? item.activityDate.slice(0, 10) : "",
          location: item.location || "",
          coordinatorId: item.coordinator?._id || "",
        },
      }));
    }

    if (type === "document") {
      setEditingId(item._id);
      setForm((prev) => ({
        ...prev,
        document: {
          title: item.title || "",
          description: item.description || "",
          activityId: item.activity?._id || "",
          file: null,
        },
      }));
    }

    if (type === "beneficiary") {
      setEditingId(item.beneficiaryId);
      setForm((prev) => ({
        ...prev,
        beneficiary: {
          fullName: item.fullName || "",
          age: item.age || "",
          gender: item.gender || "male",
          phone: item.phone || "",
          email: item.email || "",
          address: item.address || "",
          education: item.education || "",
          occupation: item.occupation || "",
          assistanceDetails: item.assistanceDetails || "",
        },
      }));
    }

    if (type === "allocation") {
      setEditingId(item.allocationId);
      setForm((prev) => ({
        ...prev,
        allocation: {
          donationId: "",
          allocatedAmount: item.allocatedAmount || "",
          purpose: item.purpose || "General",
          notes: item.notes || "",
          allocationDate: item.allocationDate
            ? item.allocationDate.slice(0, 10)
            : "",
        },
      }));
    }

    setShowModal(true);
  };

  const handleChange = (type, field, value) => {
    setForm((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: value,
      },
    }));
  };

  const saveForm = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (modalType === "coordinator") {
        await assignCoordinator({
          programId,
          coordinatorId: form.coordinator.coordinatorId.trim(),
        });
      }

      if (modalType === "activity") {
        const payload = {
          ...form.activity,
          programId,
          coordinatorId: form.activity.coordinatorId.trim() || undefined,
        };

        if (editingId) {
          await updateActivity(editingId, payload);
        } else {
          await createActivity(payload);
        }
      }

      if (modalType === "document") {
        if (editingId) {
          await updateProgramDocument(editingId, {
            title: form.document.title,
            description: form.document.description,
            activityId: form.document.activityId.trim() || null,
          });
        } else {
          const formData = new FormData();

          formData.append("programId", programId);
          formData.append("title", form.document.title);
          formData.append("description", form.document.description);

          if (form.document.activityId.trim()) {
            formData.append("activityId", form.document.activityId.trim());
          }

          if (form.document.file) {
            formData.append("file", form.document.file);
          }

          await uploadProgramDocument(formData);
        }
      }

      if (modalType === "beneficiary") {
        const payload = {
          ...form.beneficiary,
          programId,
          age: Number(form.beneficiary.age),
        };

        if (editingId) {
          await updateBeneficiary(editingId, payload);
        } else {
          await createBeneficiary(payload);
        }
      }

      if (modalType === "allocation") {
        const payload = {
          allocatedAmount: Number(form.allocation.allocatedAmount),
          purpose: form.allocation.purpose,
          notes: form.allocation.notes,
          allocationDate: form.allocation.allocationDate,
        };

        if (editingId) {
          await updateAllocation(editingId, payload);
        } else {
          await createAllocation({
            ...payload,
            donationId: form.allocation.donationId.trim(),
            programId,
          });
        }
      }

      setShowModal(false);
      setSuccess("Details saved successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save details.");
    } finally {
      setSaving(false);
    }
  };

  const performAction = async (apiCall, successMessage) => {
    try {
      setError("");
      setSuccess("");

      await apiCall();

      setSuccess(successMessage);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed.");
    }
  };

  const badge = (status) => {
    const variant =
      status === "active" || status === "completed"
        ? "success"
        : status === "inactive" || status === "planned" || status === "ongoing"
          ? "warning"
          : "secondary";

    return <Badge bg={variant}>{status || "—"}</Badge>;
  };

  const actionButton = (label, onClick, variant = "outline-primary") => (
    <Button size="sm" variant={variant} className="me-1 mb-1" onClick={onClick}>
      {label}
    </Button>
  );

  const field = (type, name, label, options = {}) => (
    <Form.Group className="mb-3" key={name}>
      <Form.Label>{label}</Form.Label>

      {options.select ? (
        <Form.Select
          value={form[type][name]}
          onChange={(e) => handleChange(type, name, e.target.value)}
          required={options.required}
        >
          {options.select.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Form.Select>
      ) : options.textarea ? (
        <Form.Control
          as="textarea"
          rows={3}
          value={form[type][name]}
          onChange={(e) => handleChange(type, name, e.target.value)}
        />
      ) : (
        <Form.Control
          type={options.type || "text"}
          value={form[type][name]}
          onChange={(e) => handleChange(type, name, e.target.value)}
          required={options.required}
          min={options.type === "number" ? 0 : undefined}
        />
      )}
    </Form.Group>
  );

  const renderFields = () => {
    switch (modalType) {
      case "coordinator":
        return field("coordinator", "coordinatorId", "Select Coordinator", {
          required: true,
          select: [
            { value: "", label: "Choose a coordinator" },
            ...members.map((member) => ({
              value: member.user._id,
              label: `${member.user.fullName} (${member.user.email})`,
            })),
          ],
        });

      case "activity":
        return (
          <>
            {field("activity", "activityName", "Activity Name", {
              required: true,
            })}
            {field("activity", "description", "Description", {
              textarea: true,
            })}
            {field("activity", "activityDate", "Activity Date", {
              type: "date",
              required: true,
            })}
            {field("activity", "location", "Location")}
            {field("activity", "coordinatorId", "Select Coordinator", {
              select: [
                { value: "", label: "Choose a coordinator (optional)" },
                ...members.map((member) => ({
                  value: member.user._id,
                  label: `${member.user.fullName} (${member.user.email})`,
                })),
              ],
            })}
          </>
        );

      case "document":
        return (
          <>
            {field("document", "title", "Document Title", {
              required: true,
            })}
            {field("document", "description", "Description", {
              textarea: true,
            })}
            {field("document", "activityId", "Activity Mongo ID")}

            {!editingId && (
              <Form.Group className="mb-3">
                <Form.Label>Select File</Form.Label>
                <Form.Control
                  type="file"
                  required
                  onChange={(e) =>
                    handleChange(
                      "document",
                      "file",
                      e.target.files?.[0] || null,
                    )
                  }
                />
              </Form.Group>
            )}
          </>
        );

      case "beneficiary":
        return (
          <>
            {field("beneficiary", "fullName", "Full Name", {
              required: true,
            })}
            {field("beneficiary", "age", "Age", {
              type: "number",
              required: true,
            })}
            {field("beneficiary", "gender", "Gender", {
              select: [
                { value: "male", label: "Male" },
                { value: "female", label: "Female" },
                { value: "other", label: "Other" },
              ],
            })}
            {field("beneficiary", "phone", "Phone")}
            {field("beneficiary", "email", "Email", {
              type: "email",
            })}
            {field("beneficiary", "address", "Address", {
              textarea: true,
            })}
            {field("beneficiary", "education", "Education")}
            {field("beneficiary", "occupation", "Occupation")}
            {field("beneficiary", "assistanceDetails", "Assistance Details", {
              textarea: true,
            })}
          </>
        );

      case "allocation":
        return (
          <>
            {!editingId &&
              field("allocation", "donationId", "Select Donation", {
                required: true,
                select: [
                  { value: "", label: "Choose a donation" },
                  ...donations.map((donation) => {
                    const donorName =
                      donation.donorType === "organization"
                        ? donation.organization?.name || "Organization"
                        : donation.user?.fullName || "Individual";

                    return {
                      value: donation._id,
                      label: `${donorName} | ₹${Number(
                        donation.amount || 0,
                      ).toLocaleString("en-IN")} | ${
                        donation.paymentMethod || "Payment"
                      }`,
                    };
                  }),
                ],
              })}

            {field("allocation", "allocatedAmount", "Allocated Amount", {
              type: "number",
              required: true,
            })}

            {field("allocation", "purpose", "Purpose", {
              required: true,
            })}

            {field("allocation", "notes", "Notes", {
              textarea: true,
            })}

            {field("allocation", "allocationDate", "Allocation Date", {
              type: "date",
              required: true,
            })}
          </>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" />
        <p className="mt-2">Loading program sections...</p>
      </div>
    );
  }

  return (
    <div className="program-submodules mt-4">
      <h4 className="mb-3">Program Management</h4>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}

      <Tabs
        activeKey={activeTab}
        onSelect={(key) => setActiveTab(key)}
        className="mb-3"
        mountOnEnter
      >
        {/* COORDINATORS */}
        <Tab
          eventKey="coordinators"
          title={`Coordinators (${data.coordinators.length})`}
        >
          <div className="d-flex justify-content-end my-3">
            <Button onClick={() => openCreate("coordinator")}>
              + Assign Coordinator
            </Button>
          </div>

          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Coordinator</th>
                <th>Email</th>
                <th>Assigned By</th>
                <th>Assigned Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.coordinators.map((item) => (
                <tr key={item._id}>
                  <td>{item.coordinator?.fullName || "—"}</td>
                  <td>{item.coordinator?.email || "—"}</td>
                  <td>{item.assignedBy?.fullName || "—"}</td>
                  <td>
                    {item.assignedAt
                      ? new Date(item.assignedAt).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td>{badge(item.status)}</td>
                  <td>
                    {actionButton(
                      item.status === "active" ? "Deactivate" : "Activate",
                      () =>
                        performAction(
                          () =>
                            updateCoordinatorStatus(item._id, {
                              status:
                                item.status === "active"
                                  ? "inactive"
                                  : "active",
                            }),
                          "Coordinator status updated.",
                        ),
                    )}
                  </td>
                </tr>
              ))}

              {!data.coordinators.length && (
                <tr>
                  <td colSpan="6" className="text-center">
                    No coordinators assigned.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>

        {/* ACTIVITIES */}
        <Tab
          eventKey="activities"
          title={`Activities (${data.activities.length})`}
        >
          <div className="d-flex justify-content-end my-3">
            <Button onClick={() => openCreate("activity")}>
              + Add Activity
            </Button>
          </div>

          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Activity</th>
                <th>Date</th>
                <th>Location</th>
                <th>Coordinator</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.activities.map((item) => (
                <tr key={item._id}>
                  <td>{item.activityName}</td>
                  <td>
                    {item.activityDate
                      ? new Date(item.activityDate).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td>{item.location || "—"}</td>
                  <td>{item.coordinator?.fullName || "—"}</td>
                  <td>{badge(item.status)}</td>
                  <td>
                    {actionButton("Edit", () => openEdit("activity", item))}

                    {item.status === "archived"
                      ? actionButton(
                          "Restore",
                          () =>
                            performAction(
                              () => restoreActivity(item._id),
                              "Activity restored.",
                            ),
                          "outline-success",
                        )
                      : actionButton(
                          "Archive",
                          () =>
                            performAction(
                              () => archiveActivity(item._id),
                              "Activity archived.",
                            ),
                          "outline-danger",
                        )}
                  </td>
                </tr>
              ))}

              {!data.activities.length && (
                <tr>
                  <td colSpan="6" className="text-center">
                    No activities found.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>

        {/* DOCUMENTS */}
        <Tab
          eventKey="documents"
          title={`Documents (${data.documents.length})`}
        >
          <div className="d-flex justify-content-end my-3">
            <Button onClick={() => openCreate("document")}>
              + Upload Document
            </Button>
          </div>

          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Title</th>
                <th>File</th>
                <th>Type</th>
                <th>Uploaded By</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.documents.map((item) => (
                <tr key={item._id}>
                  <td>{item.title}</td>
                  <td>
                    {item.fileUrl ? (
                      <a
                        href={`http://localhost:5000${item.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {item.fileName || "View File"}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{item.fileType || "—"}</td>
                  <td>{item.uploadedBy?.fullName || "—"}</td>
                  <td>{badge(item.status)}</td>
                  <td>
                    {actionButton("Edit", () => openEdit("document", item))}

                    {item.status === "archived"
                      ? actionButton(
                          "Restore",
                          () =>
                            performAction(
                              () => restoreProgramDocument(item._id),
                              "Document restored.",
                            ),
                          "outline-success",
                        )
                      : actionButton(
                          "Archive",
                          () =>
                            performAction(
                              () => archiveProgramDocument(item._id),
                              "Document archived.",
                            ),
                          "outline-danger",
                        )}
                  </td>
                </tr>
              ))}

              {!data.documents.length && (
                <tr>
                  <td colSpan="6" className="text-center">
                    No documents uploaded.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>

        {/* BENEFICIARIES */}
        <Tab
          eventKey="beneficiaries"
          title={`Beneficiaries (${data.beneficiaries.length})`}
        >
          <div className="d-flex justify-content-end my-3">
            <Button onClick={() => openCreate("beneficiary")}>
              + Add Beneficiary
            </Button>
          </div>

          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Beneficiary ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Gender</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.beneficiaries.map((item) => (
                <tr key={item.beneficiaryId}>
                  <td>{item.beneficiaryId}</td>
                  <td>{item.fullName}</td>
                  <td>{item.phone || "—"}</td>
                  <td>{item.gender}</td>
                  <td>{badge(item.status)}</td>
                  <td>
                    {actionButton("Edit", () => openEdit("beneficiary", item))}

                    {item.status === "archived" ? (
                      actionButton(
                        "Restore",
                        () =>
                          performAction(
                            () => restoreBeneficiary(item.beneficiaryId),
                            "Beneficiary restored.",
                          ),
                        "outline-success",
                      )
                    ) : (
                      <>
                        {item.status === "active"
                          ? actionButton("Deactivate", () =>
                              performAction(
                                () => deactivateBeneficiary(item.beneficiaryId),
                                "Beneficiary deactivated.",
                              ),
                            )
                          : actionButton("Activate", () =>
                              performAction(
                                () => activateBeneficiary(item.beneficiaryId),
                                "Beneficiary activated.",
                              ),
                            )}

                        {actionButton(
                          "Archive",
                          () =>
                            performAction(
                              () => archiveBeneficiary(item.beneficiaryId),
                              "Beneficiary archived.",
                            ),
                          "outline-danger",
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}

              {!data.beneficiaries.length && (
                <tr>
                  <td colSpan="6" className="text-center">
                    No beneficiaries found.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>

        {/* DONATION ALLOCATIONS */}
        <Tab
          eventKey="allocations"
          title={`Allocations (${data.allocations.length})`}
        >
          <div className="d-flex justify-content-end my-3">
            <Button onClick={() => openCreate("allocation")}>
              + Allocate Donation
            </Button>
          </div>

          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Allocation ID</th>
                <th>Donation Amount</th>
                <th>Allocated Amount</th>
                <th>Purpose</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.allocations.map((item) => (
                <tr key={item.allocationId}>
                  <td>{item.allocationId}</td>
                  <td>
                    ₹
                    {Number(item.donation?.amount || 0).toLocaleString("en-IN")}
                  </td>
                  <td>
                    ₹{Number(item.allocatedAmount || 0).toLocaleString("en-IN")}
                  </td>
                  <td>{item.purpose || "—"}</td>
                  <td>
                    {item.allocationDate
                      ? new Date(item.allocationDate).toLocaleDateString(
                          "en-IN",
                        )
                      : "—"}
                  </td>
                  <td>{badge(item.status)}</td>
                  <td>
                    {actionButton("Edit", () => openEdit("allocation", item))}

                    {item.status === "archived"
                      ? actionButton(
                          "Restore",
                          () =>
                            performAction(
                              () => restoreAllocation(item.allocationId),
                              "Allocation restored.",
                            ),
                          "outline-success",
                        )
                      : actionButton(
                          "Archive",
                          () =>
                            performAction(
                              () => archiveAllocation(item.allocationId),
                              "Allocation archived.",
                            ),
                          "outline-danger",
                        )}
                  </td>
                </tr>
              ))}

              {!data.allocations.length && (
                <tr>
                  <td colSpan="7" className="text-center">
                    No allocations found.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>
      </Tabs>

      {/* CREATE / EDIT MODAL */}
      <Modal
        show={showModal}
        onHide={() => !saving && setShowModal(false)}
        centered
      >
        <Form onSubmit={saveForm}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editingId ? "Edit" : "Add"}{" "}
              {modalType.charAt(0).toUpperCase() + modalType.slice(1)}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>{renderFields()}</Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default ProgramSubmodules;
