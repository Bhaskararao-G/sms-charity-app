import { Modal } from "react-bootstrap";
import SButton from "../Button/Button";

export default function ConfirmationModal({ title, message, action, onCancel, onConfirm }) {
  return (
    <Modal
      show={Boolean(action)}
      onHide={onCancel}
      centered
      aria-labelledby="confirmation-title"
      aria-describedby="confirmation-message"
    >
      <Modal.Header closeButton>
        <Modal.Title as="h4" id="confirmation-title">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body id="confirmation-message">{message}</Modal.Body>
      <Modal.Footer>
        <SButton variant="outline-secondary" label="Cancel" onClick={onCancel} />
        <SButton label={action} onClick={onConfirm} />
      </Modal.Footer>
    </Modal>
  );
}
