import type { ReactNode } from "react";

interface CardProps {
    title: string;
    content?: ReactNode;
    footer?: ReactNode;
    children?: ReactNode;
    className?: string;
}

export const Card = ({
    title,
    content,
    footer,
    children,
    className = ""
}: CardProps) => {
    return (
        <div className={`card shadow-sm mb-3 ${className}`}>
            <div className="card-header fw-bold">
                {title}
            </div>

            <div className="card-body">
                {content}
                {children}
            </div>

            {footer && (
                <div className="card-footer text-body-secondary">
                    {footer}
                </div>
            )}
        </div>
    );
};