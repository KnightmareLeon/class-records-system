import { useEffect } from 'react';
import "./StatusDialog.css"

export default function StatusDialog({ isOpen, onClose, text, title}){
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!isOpen) return null;
    return (
      <div className="modal-overlay">
        <div 
          className="status-dialog-modal-content"
        >
          <h2 className='status-dialog-title'>{title}</h2>
          <p>{text}</p>
          <div className="cancel-confirm-buttons">
              <button
              type="button"
              className="action-button primary-red-background"
              onClick={onClose}
              >
              Confirm
              </button>
          </div>
        </div>
      </div>
    )
}