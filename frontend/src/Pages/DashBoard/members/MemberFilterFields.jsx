import { Fragment } from "react";
import { Form } from "react-bootstrap";
import { bloodGroups } from "./memberOptions";

export default function MemberFilterFields({ filters, users, onChange, showLabels = false }) {
  const fields = [
    { name: "status", label: "Status", all: "All Status", options: [["active", "Active"], ["archived", "Archived"]] },
    { name: "role", label: "Role", all: "All Roles", options: [["admin", "Admin"], ["member", "Member"]] },
    { name: "bloodGroup", label: "Blood Group", all: "All Blood Groups", options: bloodGroups.map((group) => [group, group]) },
    { name: "createdBy", label: "Created By", all: "All Creators", options: users.map((user) => [user._id, user.fullName]) },
  ];

  return fields.map(({ name, label, all, options }) => {
    const id = `members-filter-${name}`;
    const select = (
      <Form.Select
        id={id}
        aria-label={showLabels ? undefined : `Filter by ${name === "createdBy" ? "creator" : label.toLowerCase()}`}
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
