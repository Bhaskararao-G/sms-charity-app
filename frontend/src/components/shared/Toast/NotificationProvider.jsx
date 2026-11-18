import { useRef, useState } from "react";
import { CloseButton, Toast, ToastContainer } from "react-bootstrap";
import { NotificationsContext } from "./useNotifications";

export default function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const nextId = useRef(0);

  function notify(message, variant) {
    const notification = { id: nextId.current++, message, variant };
    setNotifications((previous) => [notification, ...previous]);
  }

  function dismiss(id) {
    setNotifications((previous) => previous.filter((item) => item.id !== id));
  }

  return (
    <NotificationsContext.Provider value={notify}>
      {children}
      <ToastContainer position="top-end" className="position-fixed p-3">
        {notifications.map(({ id, message, variant }) => (
          <Toast
            key={id}
            bg={variant}
            data-bs-theme="dark"
            onClose={() => dismiss(id)}
            delay={3000}
            autohide
          >
            <Toast.Body className="d-flex align-items-start gap-3 text-white">
              <span className="flex-grow-1">{message}</span>
              <CloseButton aria-label="Dismiss notification" onClick={() => dismiss(id)} />
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </NotificationsContext.Provider>
  );
}
