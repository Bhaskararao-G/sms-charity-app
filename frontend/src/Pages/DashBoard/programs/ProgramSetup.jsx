import { useEffect, useState } from "react";
import { Alert, Button, Dropdown, Form, Spinner } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getProgramWorkflow,
  saveProgramSetup,
} from "../../../services/programService";
import { getUsers } from "../../../services/userService";
import ProgramMediaInput from "./ProgramMediaInput";
import { programError } from "./programWorkflowUi";
import "./ProgramWorkflow.css";
import UserSelector from "../../../components/shared/UserSelector";
import { FaArrowLeft } from "react-icons/fa";
const programsPath = "/dashboard/programs";
const emptyFields = {
  programName: "",
  description: "",
  objectives: "",
  location: "",
  startDate: "",
  endDate: "",
  budget: "0",
};
const programFields = [
  {
    name: "programName",
    label: "Program name",
    placeholder: "Enter the program name",
  },
  {
    name: "location",
    label: "Location",
    placeholder: "Enter the village, city or venue",
  },
  {
    name: "startDate",
    label: "Start date",
    type: "date",
    hint: "Choose the first day of the program.",
  },
  {
    name: "endDate",
    label: "End date",
    type: "date",
    hint: "Choose a date on or after the start date.",
  },
  {
    name: "budget",
    label: "Budget (₹)",
    type: "number",
    placeholder: "0.00",
    min: "0",
    step: "0.01",
    required: false,
  },
  {
    name: "description",
    label: "Description",
    as: "textarea",
    placeholder: "Describe the program and who it will support",
  },
  {
    name: "objectives",
    label: "Objectives (one per line)",
    as: "textarea",
    placeholder: "Enter one objective per line",
    required: false,
  },
];

const beneficiaryFields = [
  ["fullName", "Full name", "Enter the beneficiary’s full name"],
  ["age", "Age", "Enter age in years", "number"],
  ["gender", "Gender", undefined, "select"],
  ["phone", "Phone", "Enter the phone number", "tel"],
  ["address", "Address", "Enter the beneficiary’s address"],
  ["assistanceDetails", "Assistance details", "Describe the assistance needed"],
];

function Field({
  id,
  label,
  value,
  onChange,
  as,
  type,
  children,
  hint,
  ...props
}) {
  const Control = as === "select" ? Form.Select : Form.Control;
  return (
    <Form.Group controlId={id}>
      <Form.Label>{label}</Form.Label>
      <Control
        as={as === "textarea" ? "textarea" : undefined}
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        children={as === "select" ? children : undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...props}
      />
      {hint && <Form.Text id={`${id}-hint`}>{hint}</Form.Text>}
    </Form.Group>
  );
}

function CoordinatorDropdown({ users, selected, onChange }) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = users.filter((user) =>
    `${user.fullName} ${user.email}`.toLowerCase().includes(query),
  );

  return (
    <>
      <Dropdown
        autoClose="outside"
        className="program-coordinator-dropdown"
        onToggle={(open) => {
          if (!open) setSearch("");
        }}
      >
        <Dropdown.Toggle
          id="setup-coordinator-toggle"
          variant="outline-secondary"
          disabled={users.length === 0}
        >
          {selected.length
            ? `Coordinators (${selected.length} selected)`
            : "Select coordinators"}
        </Dropdown.Toggle>
        <Dropdown.Menu
          className="program-coordinator-options"
          aria-labelledby="setup-coordinator-toggle"
        >
          <Form.Control
            type="search"
            aria-label="Search coordinators"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
          <div
            className="program-coordinator-results"
            aria-label="Matching coordinators"
            role="group"
          >
            {matches.map((user) => (
              <Form.Check
                key={user._id}
                id={`coordinator-${user._id}`}
                label={`${user.fullName} (${user.email})`}
                checked={selected.includes(user._id)}
                onChange={(event) => onChange(user._id, event.target.checked)}
              />
            ))}
            {matches.length === 0 && (
              <p className="mb-0" role="status">
                No coordinators match your search.
              </p>
            )}
          </div>
        </Dropdown.Menu>
      </Dropdown>
      {selected.length > 0 && (
        <p className="mb-0">
          {users
            .filter((user) => selected.includes(user._id))
            .map((user) => user.fullName)
            .join(", ")}
        </p>
      )}
      {users.length === 0 && (
        <p className="mb-0">There are no active accounts to assign.</p>
      )}
    </>
  );
}

export default function ProgramSetup() {
  const { programId } = useParams();
  return <ProgramSetupForm key={programId ?? "new"} programId={programId} />;
}

function ProgramSetupForm({ programId }) {
  const navigate = useNavigate();
  const [requestId] = useState(() => crypto.randomUUID());
  const [fields, setFields] = useState(emptyFields);
  const [workflow, setWorkflow] = useState(null);
  const [users, setUsers] = useState(null);
  const [coordinatorIds, setCoordinatorIds] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([{ key: requestId }]);
  const [discardPendingAllocations, setDiscardPendingAllocations] =
    useState(false);
  const [files, setFiles] = useState([]);
  const [removeMediaIds, setRemoveMediaIds] = useState([]);
  const [mediaEdits, setMediaEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [mediaError, setMediaError] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([getUsers(), programId ? getProgramWorkflow(programId) : null])
      .then(([accounts, details]) => {
        if (ignore) return;
        setUsers(accounts.users.filter((user) => user.status === "active"));
        if (details) {
          const { program } = details;
          setWorkflow(details);
          setFields({
            programName: program.programName,
            description: program.description,
            objectives: program.objectives.join("\n"),
            location: program.location,
            startDate: program.startDate.slice(0, 10),
            endDate: program.endDate.slice(0, 10),
            budget: String(program.budget ?? 0),
          });
          setCoordinatorIds(
            details.assignments
              .filter(
                (assignment) => assignment.coordinator?.status === "active",
              )
              .map((assignment) => assignment.coordinator._id),
          );
          setBeneficiaries(
            details.beneficiaries.map((beneficiary) => ({
              ...beneficiary,
              key: beneficiary.beneficiaryId,
            })),
          );
        }
      })
      .catch((failure) => {
        if (!ignore)
          setError(programError(failure, "Could not load the program form."));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [programId]);

  const state = workflow?.program.workflowState;
  const readOnly =
    workflow?.program.status === "archived" || state === "closed";
  const canChangeRoster = !state || state === "under_verification";
  const cancelPath = programId ? `${programsPath}/${programId}` : programsPath;

  async function submit(event) {
    event.preventDefault();
    if (saving || mediaError) return;
    if (!coordinatorIds.length) {
      setError("Choose at least one coordinator.");
      document.getElementById("setup-coordinator-toggle")?.focus();
      return;
    }
    setSaving(true);
    setError("");
    try {
      const result = await saveProgramSetup(
        programId,
        {
          ...fields,
          requestId,
          expectedRevision: workflow?.program.workflowRevision,
          objectives: fields.objectives
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
          coordinatorIds,
          beneficiaries: beneficiaries.map((beneficiary) => ({
            beneficiaryId: beneficiary.beneficiaryId,
            ...Object.fromEntries(
              beneficiaryFields.map(([name]) => [name, beneficiary[name]]),
            ),
          })),
          discardPendingAllocations,
          removeMediaIds,
          mediaEdits: Object.entries(mediaEdits)
            .filter(([_id]) => !removeMediaIds.includes(_id))
            .map(([_id, caption]) => ({ _id, ...caption })),
        },
        files,
      );
      navigate(`${programsPath}/${result.programId}`, { replace: true });
    } catch (failure) {
      setError(programError(failure, "Could not save the program."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="program-workflow">
      <header>
        <Link to={cancelPath} className="program-back-button">
          <FaArrowLeft />
          Back to {programId ? "Program" : "Programs"}
        </Link>
        <h1>{programId ? "Edit program" : "Create program"}</h1>
      </header>
      {loading && (
        <p role="status">
          <Spinner as="span" size="sm" aria-hidden="true" /> Loading program
          form…
        </p>
      )}
      {error && !users && <Alert variant="danger">{error}</Alert>}
      {readOnly && <Alert variant="info">This program is read-only.</Alert>}
      {!loading && users && !readOnly && (
        <Form onSubmit={submit} className="program-workflow">
          <fieldset disabled={saving} className="program-workflow">
            <section
              className="program-workflow-section"
              aria-labelledby="setup-details-heading"
            >
              <h2 id="setup-details-heading">Program details</h2>
              <div className="program-workflow-grid">
                {programFields.map(({ name, ...field }) => (
                  <Field
                    key={name}
                    id={`setup-${name}`}
                    value={fields[name]}
                    min={name === "endDate" ? fields.startDate : undefined}
                    required
                    {...field}
                    onChange={(value) =>
                      setFields((current) => ({ ...current, [name]: value }))
                    }
                  />
                ))}
              </div>
            </section>

            <section
              className="program-workflow-section"
              aria-labelledby="setup-coordinators-heading"
            >
              <h2 id="setup-coordinators-heading">Coordinators</h2>
              <UserSelector
                options={users}
                value={coordinatorIds}
                onChange={setCoordinatorIds}
                multiple={true}
                placeholder="Select coordinators"
                label="Coordinators"
                getOptionLabel={(user) => `${user.fullName} (${user.email})`}
                getOptionValue={(user) => user._id}
              />
            </section>
            <section
              className="program-workflow-section"
              aria-labelledby="setup-beneficiaries-heading"
            >
              <h2 id="setup-beneficiaries-heading">Beneficiaries</h2>
              {beneficiaries.map((beneficiary, index) => (
                <fieldset
                  className="program-workflow-record"
                  key={beneficiary.key}
                >
                  <legend>Beneficiary {index + 1}</legend>
                  <div className="program-workflow-grid">
                    {beneficiaryFields.map(
                      ([name, label, placeholder, kind]) => (
                        <Field
                          key={name}
                          id={`beneficiary-${beneficiary.key}-${name}`}
                          label={label}
                          placeholder={placeholder}
                          type={kind === "select" ? undefined : kind}
                          as={kind === "select" ? kind : undefined}
                          min={name === "age" ? 1 : undefined}
                          required={name === "fullName"}
                          value={beneficiary[name]}
                          onChange={(value) =>
                            setBeneficiaries((current) =>
                              current.map((item) =>
                                item.key === beneficiary.key
                                  ? { ...item, [name]: value }
                                  : item,
                              ),
                            )
                          }
                        >
                          {kind === "select" && (
                            <>
                              <option value="">Select gender</option>
                              <option value="female">Female</option>
                              <option value="male">Male</option>
                              <option value="other">Other</option>
                            </>
                          )}
                        </Field>
                      ),
                    )}
                  </div>
                  {canChangeRoster && beneficiaries.length > 1 && (
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      onClick={() =>
                        setBeneficiaries((current) =>
                          current.filter(
                            (item) => item.key !== beneficiary.key,
                          ),
                        )
                      }
                    >
                      Remove beneficiary {index + 1}
                    </Button>
                  )}
                </fieldset>
              ))}
              {canChangeRoster && (
                <Button
                  variant="outline-primary"
                  onClick={() =>
                    setBeneficiaries((current) => [
                      ...current,
                      { key: crypto.randomUUID() },
                    ])
                  }
                >
                  Add beneficiary
                </Button>
              )}
            </section>

            <section
              className="program-workflow-section"
              aria-labelledby="setup-media-heading"
            >
              <h2 id="setup-media-heading">Images and videos</h2>
              <ProgramMediaInput
                id="setup-files"
                files={files}
                error={mediaError}
                onChange={(selected, error) => {
                  setFiles(selected);
                  setMediaError(error);
                }}
              />

              {workflow?.media?.length > 0 && (
                <div className="program-media-grid program-media-edit-grid">
                  {workflow.media.map((file) => {
                    const removed = removeMediaIds.includes(file._id);
                    const isVideo =
                      file.resourceType === "video" ||
                      file.mimeType?.startsWith("video/");

                    return (
                      <div
                        key={file._id}
                        className="program-media-card"
                        style={{ opacity: removed ? 0.5 : 1 }}
                      >
                        <div className="program-media-preview">
                          {isVideo ? (
                            <video
                              src={file.fileUrl}
                              controls
                              playsInline
                              preload="metadata"
                            />
                          ) : (
                            <img src={file.fileUrl} alt={file.fileName} />
                          )}
                        </div>

                        <div className="program-media-body">
                          <h3>{file.title || file.fileName}</h3>

                          {removed ? (
                            <button
                              type="button"
                              className="program-media-undo"
                              onClick={() =>
                                setRemoveMediaIds((current) =>
                                  current.filter((id) => id !== file._id),
                                )
                              }
                            >
                              Undo
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="program-media-remove"
                              onClick={() =>
                                setRemoveMediaIds((current) => [
                                  ...current,
                                  file._id,
                                ])
                              }
                              aria-label={`Remove ${file.fileName}`}
                              title="Remove media"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {workflow?.program.pendingAllocations?.length > 0 && (
              <Form.Check
                id="discard-pending-allocations"
                label="Discard previously saved pending allocations"
                checked={discardPendingAllocations}
                onChange={(event) =>
                  setDiscardPendingAllocations(event.target.checked)
                }
              />
            )}
          </fieldset>
          {error && <Alert variant="danger">{error}</Alert>}
          <div className="program-workflow-actions">
            <Link to={cancelPath} className="btn btn-outline-secondary">
              Cancel
            </Link>
            <Button type="submit" disabled={saving || Boolean(mediaError)}>
              {saving
                ? "Saving…"
                : programId
                  ? "Save changes"
                  : "Create program"}
            </Button>
          </div>
        </Form>
      )}
    </div>
  );
}
