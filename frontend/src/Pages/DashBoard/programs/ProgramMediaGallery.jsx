import { useEffect, useRef, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { FaDownload, FaShareAlt } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import { getWorkflowMedia } from "../../../services/programService";

function Card({ programId, file, linked }) {
  const card = useRef(null);
  const [preview, setPreview] = useState(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [notice, setNotice] = useState("");
  const [copyText, setCopyText] = useState("");
  const id = `program-media-${file._id}`;
  const title = file.title || file.fileName;
  const isVideo = file.mimeType?.startsWith("video/");

  useEffect(() => {
    if (linked) card.current?.scrollIntoView({ block: "center" });
  }, [linked]);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    async function loadPreview() {
      try {
        const blob = await getWorkflowMedia(programId, file._id, controller.signal);
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setPreview({ blob, url: objectUrl });
      } catch {
        if (!controller.signal.aborted) setPreviewFailed(true);
      }
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      void loadPreview();
    }, { rootMargin: "150px" });
    observer.observe(card.current);
    return () => {
      observer.disconnect();
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [programId, file._id]);

  async function download() {
    setDownloading(true);
    setNotice("");
    try {
      const url = preview?.url || URL.createObjectURL(await getWorkflowMedia(programId, file._id));
      const link = document.createElement("a");
      link.href = url;
      link.download = file.fileName;
      link.click();
      if (!preview) setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setNotice("Could not download this file.");
    } finally {
      setDownloading(false);
    }
  }

  async function share() {
    setNotice("");
    setCopyText("");
    const url = new URL(window.location.href);
    url.hash = id;
    const summary = [title, file.description, url.href].filter(Boolean).join("\n");
    const attachment = preview && new File([preview.blob], file.fileName, { type: file.mimeType });

    if (navigator.share) {
      try {
        if (attachment && navigator.canShare?.({ files: [attachment] })) {
          await navigator.share({ title, text: file.description || title, files: [attachment] });
        } else {
          await navigator.share({ title, text: file.description, url: url.href });
        }
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(summary);
      setNotice("Share details copied.");
    } catch {
      setCopyText(summary);
    }
  }

  return (
    <li ref={card} id={id} className="program-media-card">
      <div className="program-media-preview">
        {previewFailed || !preview ? (
          <p>{previewFailed ? "Preview unavailable." : "Loading preview…"}</p>
        ) : isVideo ? (
          <video src={preview.url} controls playsInline preload="metadata" aria-label={title}
            onError={() => setPreviewFailed(true)} />
        ) : (
          <img src={preview.url} alt={title} onError={() => setPreviewFailed(true)} />
        )}
      </div>
      <div className="program-media-body">
        <h3>{title}</h3>
        {file.description && <p className="program-media-description">{file.description}</p>}
        <div className="program-media-actions">
          <Button size="sm" variant="light" disabled={downloading} onClick={download} aria-label={`Download ${title}`}>
            <FaDownload aria-hidden="true" />
            <span>{downloading ? "Downloading…" : "Download"}</span>
          </Button>
          <Button size="sm" variant="primary" onClick={share} aria-label={`Share ${title}`}>
            <FaShareAlt aria-hidden="true" />
            <span>Share</span>
          </Button>
        </div>
        {notice && <p className="mb-0 small" role="status">{notice}</p>}
        {copyText && (
          <Form.Group controlId={`${id}-share`}>
            <Form.Label>Copy these share details</Form.Label>
            <Form.Control as="textarea" value={copyText} rows={3} readOnly onFocus={(event) => event.target.select()} />
          </Form.Group>
        )}
      </div>
    </li>
  );
}

export default function ProgramMediaGallery({ programId, files }) {
  const { hash } = useLocation();
  if (!files.length) return <p className="mb-0">No files attached.</p>;

  return (
    <ul className="program-media-grid" role="list" aria-label="Program images and videos">
      {files.map((file) => (
        <Card key={file._id} programId={programId} file={file} linked={hash === `#program-media-${file._id}`} />
      ))}
    </ul>
  );
}
