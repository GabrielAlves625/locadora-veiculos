import type { ReactNode } from "react";
import { Button } from "../Button";

interface ModalProps {
    show: boolean;
    title: string;
    onClose: () => void;
    onConfirm: () => void;
    children?: ReactNode;
}

export const Modal = ({
    show,
    title,
    onClose,
    onConfirm,
    children
}: ModalProps) => {
    if (!show) return null;

    return (
        <div
            className="modal d-block"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">

                    <div className="modal-header">
                        <h5 className="modal-title">{title}</h5>
                    </div>

                    <div className="modal-body">
                        {children}
                    </div>

                    <div className="modal-footer">
                        <Button
                            value="Cancelar"
                            variant="secondary"
                            fullWidth={false}
                            onClick={onClose}
                        />

                        <Button
                            value="Confirmar"
                            variant="danger"
                            fullWidth={false}
                            onClick={onConfirm}
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};