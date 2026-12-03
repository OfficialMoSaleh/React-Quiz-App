import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'warning',
  statsSummary = null,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const isDanger = variant === 'danger' || variant === 'exit';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            className="modal-dialog-card"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            aria-describedby="confirm-modal-desc"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                width: '48px',
                height: '5px',
                borderRadius: '999px',
                margin: '0 auto 1.15rem',
                background: isDanger ? 'var(--danger)' : 'var(--warning)',
              }}
            />

            <h3 id="confirm-modal-title" className="modal-title">
              {title}
            </h3>

            <p id="confirm-modal-desc" className="modal-desc">
              {description}
            </p>

            {statsSummary && (
              <div className="modal-progress-box">{statsSummary}</div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="btn-modern btn-secondary-soft"
                onClick={onClose}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`btn-modern ${
                  isDanger ? 'btn-danger-solid' : 'btn-primary-gradient'
                }`}
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
