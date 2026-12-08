import React, { useMemo, useState } from "react";
import { Form, Dropdown, Badge } from "react-bootstrap";
import "./UserSelector.css";

const UserSelector = ({
  options = [],
  value,
  onChange,
  multiple = false,
  placeholder = "Select user",
  label,
  disabled = false,
  isInvalid = false,
  error,
  getOptionLabel = (option) =>
    option?.user?.fullName ||
    option?.fullName ||
    option?.name ||
    option?.memberId ||
    "",
  getOptionValue = (option) => option?._id || option?.id || "",
}) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const selectedValues = multiple
    ? Array.isArray(value)
      ? value
      : []
    : value
      ? [value]
      : [];

  const filteredOptions = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return options;

    return options.filter((option) =>
      String(getOptionLabel(option)).toLowerCase().includes(term),
    );
  }, [options, search, getOptionLabel]);

  const toggleOption = (option) => {
    const optionValue = getOptionValue(option);
    if (!optionValue) return;

    if (multiple) {
      const updated = selectedValues.includes(optionValue)
        ? selectedValues.filter((item) => item !== optionValue)
        : [...selectedValues, optionValue];

      onChange?.(updated);
    } else {
      onChange?.(optionValue);
      setOpen(false);
    }
  };

  const selectedOptions = options.filter((option) =>
    selectedValues.includes(getOptionValue(option)),
  );

  return (
    <Form.Group className="user-selector">
      {label && <Form.Label>{label}</Form.Label>}

      <Dropdown
        show={open}
        onToggle={(isOpen) => setOpen(isOpen)}
        className="user-selector-dropdown"
      >
        <Dropdown.Toggle
          variant="light"
          className={`user-selector-toggle ${isInvalid ? "is-invalid" : ""}`}
          disabled={disabled}
        >
          <span className="text-truncate">
            {selectedOptions.length > 0
              ? multiple
                ? `${selectedOptions.length} user(s) selected`
                : getOptionLabel(selectedOptions[0])
              : placeholder}
          </span>
        </Dropdown.Toggle>

        <Dropdown.Menu className="w-100 p-2">
          <Form.Control
            id="user-selector-search"
            name="userSelectorSearch"
            type="search"
            placeholder="Search users..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="mb-2"
          />

          <div className="user-selector-options">
            {filteredOptions.length === 0 ? (
              <div className="text-muted small p-2">No users found</div>
            ) : (
              filteredOptions.map((option) => {
                const optionValue = getOptionValue(option);
                const selected = selectedValues.includes(optionValue);

                return (
                  <Form.Check
                    key={optionValue}
                    id={`user-selector-${optionValue}`}
                    type={multiple ? "checkbox" : "radio"}
                    name={
                      multiple
                        ? "user-selector-multiple"
                        : "user-selector-single"
                    }
                    label={getOptionLabel(option)}
                    checked={selected}
                    onChange={(event) => {
                      event.stopPropagation();
                      toggleOption(option);
                    }}
                    className="user-selector-option"
                  />
                );
              })
            )}
          </div>
        </Dropdown.Menu>
      </Dropdown>

      {multiple && selectedOptions.length > 0 && (
        <div className="user-selector-selected">
          {selectedOptions.map((option) => {
            const optionValue = getOptionValue(option);

            return (
              <Badge
                key={optionValue}
                bg="primary"
                className="user-selector-badge"
              >
                {getOptionLabel(option)}
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  style={{ fontSize: "8px" }}
                  aria-label={`Remove ${getOptionLabel(option)}`}
                  onClick={() => toggleOption(option)}
                />
              </Badge>
            );
          })}
        </div>
      )}

      {isInvalid && error && (
        <Form.Control.Feedback type="invalid" className="d-block">
          {error}
        </Form.Control.Feedback>
      )}
    </Form.Group>
  );
};

export default UserSelector;
