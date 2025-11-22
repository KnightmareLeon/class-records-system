import './ConfirmationDialog.css'
import { useEffect } from 'react';

export default function ConfirmationDialog({ isOpen, onClose, onConfirm, text, title}){
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!isOpen) return null;
    return (
      <div className="modal-overlay overlay-show" onClick={onClose}>
        <div 
          className="confirmation-dialog-modal-content confirmation-dialog-modal-show"
          onClick={(e) => e.stopPropagation()}
        >
          <form onSubmit={onConfirm}>
            <h2 className='confirmation-dialog-title'>{title}</h2>
            <p>{text}</p>
            <div className="cancel-confirm-buttons">
                <button
                type="submit"
                className="action-button primary-yellow-background"
                >
                Confirm
                </button>
                <button
                type="button"
                className="action-button primary-red-background"
                onClick={onClose}
                >
                Cancel
                </button>
            </div>
          </form>
        </div>
      </div>
    )
}