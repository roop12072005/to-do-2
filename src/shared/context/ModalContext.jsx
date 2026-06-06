import { createContext, useCallback, useContext, useState } from 'react'
import Modal from '../components/Modal'

const ModalContext = createContext(null)

function ModalHost({ modal, closeModal }) {
  if (!modal) return null

  if (modal.type === 'confirm') {
    return (
      <Modal
        isOpen
        onClose={closeModal}
        title={modal.title}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={closeModal}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger-solid"
              onClick={modal.onConfirm}
            >
              {modal.confirmLabel}
            </button>
          </>
        }
      >
        <p className="modal-message">{modal.message}</p>
      </Modal>
    )
  }

  return null
}

export function ModalProvider({ children }) {
  const [modal, setModal] = useState(null)

  const closeModal = useCallback(() => setModal(null), [])

  const openConfirmModal = useCallback(
    ({ title, message, confirmLabel = 'Confirm', onConfirm }) => {
      setModal({
        type: 'confirm',
        title,
        message,
        confirmLabel,
        onConfirm: async () => {
          await onConfirm()
          closeModal()
        },
      })
    },
    [closeModal],
  )

  return (
    <ModalContext.Provider value={{ openConfirmModal, closeModal }}>
      {children}
      <ModalHost modal={modal} closeModal={closeModal} />
    </ModalContext.Provider>
  )
}

export function useModal() {
  const context = useContext(ModalContext)

  if (!context) {
    throw new Error('useModal must be used within ModalProvider')
  }

  return context
}
