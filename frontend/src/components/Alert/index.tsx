interface AlertProps {
    type: "success" | "danger" | "warning" | "info";
    message: string;
}

export const Alert = ({ type, message }: AlertProps) => {
    if (!message) return null;

    return (
        <div className={`alert alert-${type}`} role="alert">
            {message}
        </div>
    );
};