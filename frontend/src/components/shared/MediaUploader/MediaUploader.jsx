
import { useEffect, useRef, useState } from "react";
import { Form } from "react-bootstrap";
import { FaTimes, FaCloudUploadAlt } from "react-icons/fa";
import "./MediaUploader.css";

export default function MediaUploader({
  id,
  label = "Upload media",
  accept = "image/*",
  multiple = false,
  selectedFiles = [],
  previewUrl = "",
  helperText = "",
  error = "",
  disabled = false,
  onChange,
  onRemove,
}) {
  const [filePreviews, setFilePreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!multiple || selectedFiles.length === 0) {
      setFilePreviews([]);
      return;
    }

    const previews = selectedFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setFilePreviews(previews);

    return () => {
      previews.forEach(({ url }) => URL.revokeObjectURL(url));
    };
  }, [multiple, selectedFiles]);

  const handleFileChange = (event) => {
    onChange?.(event);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (disabled || !event.dataTransfer.files.length) return;

    const dataTransfer = new DataTransfer();
    const files = multiple
      ? Array.from(event.dataTransfer.files)
      : [event.dataTransfer.files[0]];

    files.forEach((file) => dataTransfer.items.add(file));

    if (inputRef.current) {
      inputRef.current.files = dataTransfer.files;
      onChange?.({ target: inputRef.current });
      inputRef.current.value = "";
    }
  };

  const openFileDialog = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <Form.Group controlId={id} className="media-uploader">
      <Form.Label className="modal-label">{label}</Form.Label>

      <div
        className={`media-upload-dropzone ${isDragging ? "dragging" : ""} ${
          error ? "has-error" : ""
        } ${disabled ? "disabled" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <FaCloudUploadAlt className="media-upload-cloud-icon" />

        <p className="media-upload-title">
          Choose a file or drag &amp; drop it here
        </p>

        <p className="media-upload-subtitle">
          {helperText || "Select and upload your files"}
        </p>

        <button
          type="button"
          className="media-upload-browse-button"
          onClick={openFileDialog}
          disabled={disabled}
        >
          Browse File
        </button>

        <Form.Control
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleFileChange}
          isInvalid={Boolean(error)}
          className="media-upload-hidden-input"
          aria-describedby={`${id}-help${error ? ` ${id}-error` : ""}`}
        />
      </div>

      {error && (
        <Form.Control.Feedback type="invalid" className="d-block" id={`${id}-error`}>
          {error}
        </Form.Control.Feedback>
      )}

      {/* Single image preview - Member */}
      {previewUrl && !multiple && (
        <div className="media-uploader-preview">
          <img src={previewUrl} alt="Selected media preview" />

          <button
            type="button"
            className="media-uploader-remove"
            onClick={() => onRemove?.()}
            disabled={disabled}
            aria-label="Remove selected image"
            title="Remove image"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Selected file list - Member */}
      {!multiple && selectedFiles.length > 0 && (
        <div className="media-uploader-selected-list">
          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="media-uploader-selected-item"
            >
              <div className="media-upload-file-icon">
                {file.type.startsWith("image/") ? "IMG" : "FILE"}
              </div>

              <span className="media-uploader-file-name">
                {file.name}
              </span>

              <button
                type="button"
                className="media-uploader-remove"
                onClick={() => onRemove?.(index)}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                title="Remove file"
              >
                <FaTimes />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Multiple image/video previews - Program */}
      {multiple && filePreviews.length > 0 && (
        <div className="media-uploader-preview-grid">
          {filePreviews.map(({ file, url }, index) => (
            <div
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="media-uploader-multiple-preview"
            >
              {file.type.startsWith("image/") ? (
                <img src={url} alt={file.name} />
              ) : file.type.startsWith("video/") ? (
                <video src={url} controls />
              ) : null}

              <button
                type="button"
                className="media-uploader-remove"
                onClick={() => onRemove?.(index)}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                title="Remove file"
              >
                <FaTimes />
              </button>

              <span className="media-uploader-file-name">
                {file.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </Form.Group>
  );
}
