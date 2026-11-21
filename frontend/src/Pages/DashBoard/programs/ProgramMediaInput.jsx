import { Form } from "react-bootstrap";
import { programMediaAccept, programMediaTypes } from "./programWorkflowUi";

export function MediaCaptionFields({ id, title, description, onChange }) {
  return (
    <div className="program-workflow-grid">
      <Form.Group controlId={`${id}-title`}>
        <Form.Label>Title</Form.Label>
        <Form.Control value={title ?? ""} placeholder="Enter a title for this file" maxLength={120}
          onChange={(event) => onChange("title", event.target.value)} />
      </Form.Group>
      <Form.Group controlId={`${id}-description`}>
        <Form.Label>Description</Form.Label>
        <Form.Control as="textarea" rows={2} value={description ?? ""} placeholder="Describe what this file shows"
          maxLength={500} onChange={(event) => onChange("description", event.target.value)} />
      </Form.Group>
    </div>
  );
}

export default function ProgramMediaInput({ id, files, error, onChange }) {
  return (
    <Form.Group controlId={id}>
      <Form.Label>Attach images or videos</Form.Label>
      <Form.Control
        type="file"
        accept={programMediaAccept}
        multiple
        aria-describedby={`${id}-help${error ? ` ${id}-error` : ""}`}
        isInvalid={Boolean(error)}
        onChange={(event) => {
          const files = Array.from(event.target.files);
          const invalid = files.length > 10 || files.some((file) =>
            !programMediaTypes.includes(file.type) || file.size > 50 * 1024 * 1024
          );
          onChange(
            invalid ? [] : files.map((file) => ({ file, title: "", description: "" })),
            invalid ? "Choose up to 10 supported image or video files, each at most 50 MB." : ""
          );
        }}
      />
      <Form.Text id={`${id}-help`}>JPEG, PNG, GIF, WebP, MP4, WebM or MOV. Up to 50 MB per file.</Form.Text>
      {error && <Form.Control.Feedback id={`${id}-error`} type="invalid">{error}</Form.Control.Feedback>}
      {files.map(({ file, title, description }, index) => (
        <fieldset key={`${index}-${file.name}`} className="program-workflow-record program-media-caption">
          <legend>{file.name}</legend>
          <MediaCaptionFields id={`${id}-${index}`} title={title} description={description}
            onChange={(name, value) => onChange(files.map((item, itemIndex) =>
              itemIndex === index ? { ...item, [name]: value } : item
            ), error)} />
        </fieldset>
      ))}
    </Form.Group>
  );
}
