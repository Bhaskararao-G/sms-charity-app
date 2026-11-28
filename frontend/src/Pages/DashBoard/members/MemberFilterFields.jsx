import { Fragment } from "react";
import { Form } from "react-bootstrap";
import { bloodGroups } from "./memberOptions";

export default function MemberFilterFields({ filters, onChange, showLabels = false }) {
  const fields = [
    { name: "status", label: "Status", all: "All Status", options: [["active", "Active"], ["archived", "Archived"]] },
    { name: "role", label: "Role", all: "All Roles", options: [["admin", "Admin"], ["member", "Member"]] },
    { name: "bloodGroup", label: "Blood Group", all: "All Blood Groups", options: bloodGroups.map((group) => [group, group]) },
    {
      name: "permanentIdStatus",
      label: "Permanent ID status",
      all: "All Permanent ID statuses",
      options: [["completed", "Completed"], ["pending", "Pending"]],
    },
  ];

  return fields.map(({ name, label, all, options }) => {
    const id = `members-filter-${name}`;
    const select = (
      <Form.Select
        id={id}
        aria-label={showLabels ? undefined : `Filter by ${label.toLowerCase()}`}
        className={showLabels ? undefined : "member-filter"}
        value={filters[name]}
        onChange={(event) => onChange(name, event.target.value)}
      >
        <option value="">{all}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </Form.Select>
    );

    return showLabels ? (
      <Form.Group key={name}>
        <Form.Label htmlFor={id}>{label}</Form.Label>
        {select}
      </Form.Group>
    ) : (
      <Fragment key={name}>{select}</Fragment>
    );
  });
}
