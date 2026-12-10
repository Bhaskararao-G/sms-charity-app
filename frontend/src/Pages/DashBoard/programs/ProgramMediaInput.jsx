

import { useRef } from "react";
import { Form } from "react-bootstrap";
import {
  programMediaAccept,
  programMediaTypes,
} from "./programWorkflowUi";

// Existing uploaded media captions editing kosam
export function MediaCaptionFields({
  id,
  title,
  description,
  onChange,
}) {
  return (
    <div className="program-workflow-grid">
      <Form.Group controlId={`${id}-title`}>
        <Form.Label>Title</Form.Label>
        <Form.Control
          value={title ?? ""}
          placeholder="Enter a title for this file"
          maxLength={120}
          onChange={(event) =>
            onChange("title", event.target.value)
          }
        />
      </Form.Group>

      <Form.Group controlId={`${id}-description`}>
        <Form.Label>Description</Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
          value={description ?? ""}
          placeholder="Describe what this file shows"
          maxLength={500}
          onChange={(event) =>
            onChange("description", event.target.value)
          }
        />
      </Form.Group>
    </div>
  );
}

// New image/video selection
export default function ProgramMediaInput({
  id,
  files,
  error,
  onChange,
}) {
  const inputRef = useRef(null);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);

    const invalid =
      selectedFiles.length > 10 ||
      selectedFiles.some(
        (file) =>
          !programMediaTypes.includes(file.type) ||
          file.size > 50 * 1024 * 1024
      );

    onChange(
      invalid
        ? []
        : selectedFiles.map((file) => ({ file })),
      invalid
        ? "Choose up to 10 supported image or video files, each at most 50 MB."
        : ""
    );

    event.target.value = "";
  };

  const handleRemove = (index) => {
    const updatedFiles = files.filter(
      (_, itemIndex) => itemIndex !== index
    );

    onChange(updatedFiles, "");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <Form.Group controlId={id}>
      <Form.Label>Attach images or videos</Form.Label>

      <Form.Control
        ref={inputRef}
        type="file"
        accept={programMediaAccept}
        multiple
        aria-describedby={`${id}-help${error ? ` ${id}-error` : ""}`}
        isInvalid={Boolean(error)}
        onChange={handleFileChange}
      />

      <Form.Text id={`${id}-help`}>
        JPEG, PNG, GIF, WebP, MP4, WebM or MOV.
        Up to 10 files, 50 MB per file.
      </Form.Text>

      {error && (
        <Form.Control.Feedback
          id={`${id}-error`}
          type="invalid"
        >
          {error}
        </Form.Control.Feedback>
      )}

      {files.length > 0 && (
        <div className="program-media-selected-list">
          {files.map(({ file }, index) => (
            <div
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="program-media-selected-item"
            >
              <span className="program-media-file-name">
                {file.name}
              </span>

              <button
                type="button"
                className="program-media-remove"
                onClick={() => handleRemove(index)}
                aria-label={`Remove ${file.name}`}
                title="Remove file"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </Form.Group>
  );
}
