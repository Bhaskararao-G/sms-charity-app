
import { useMemo } from "react";
import MediaUploader from "../../../components/shared/MediaUploader/MediaUploader";
import {
  programMediaAccept,
  programMediaTypes,
} from "./programWorkflowUi";

export default function ProgramMediaInput({
  id,
  files = [],
  error,
  onChange,
}) {
  // Keep selected file references stable between renders.
  const selectedFiles = useMemo(
    () => files.map(({ file }) => file),
    [files]
  );

  const handleFileChange = (event) => {
    const newlySelectedFiles = Array.from(event.target.files || []);

    const invalid =
      files.length + newlySelectedFiles.length > 10 ||
      newlySelectedFiles.some(
        (file) =>
          !programMediaTypes.includes(file.type) ||
          file.size > 50 * 1024 * 1024
      );

    if (invalid) {
      onChange(
        files,
        "Choose up to 10 supported image or video files, each at most 50 MB."
      );
      return;
    }

    const updatedFiles = [
      ...files,
      ...newlySelectedFiles.map((file) => ({ file })),
    ];

    onChange(updatedFiles, "");
  };

  const handleRemove = (index) => {
    const updatedFiles = files.filter(
      (_, itemIndex) => itemIndex !== index
    );

    onChange(updatedFiles, "");
  };

  return (
    <MediaUploader
      id={id}
      label="Attach Program Photos / Videos"
      accept={programMediaAccept}
      multiple={true}
      selectedFiles={selectedFiles}
      error={error}
      helperText="JPEG, PNG, GIF, WebP, MP4, WebM or MOV. Up to 10 files, 50 MB per file."
      onChange={handleFileChange}
      onRemove={handleRemove}
    />
  );
}
