

interface ButtonProps {
    value: string;
    type?: 'button' | 'submit' | 'reset';
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';
    onClick: () => void;
    disabled?: boolean;
    outline?: boolean;
    size?: 'sm' | 'lg';
    fullWidth?: boolean;
    className?: string;
}
export const Button = (
   { value, type = 'button', variant = 'primary', onClick, disabled = false, size, outline = false, fullWidth = true, 
    className = '' }: ButtonProps
) => {
    return (
        <>
            <div className={fullWidth ? "d-grid" : ""}>
                <button
                    type={type}
                    className={`btn btn-${outline ? 'outline-' : ''}${variant} ${size ? `btn-${size}` : ''} ${className}`}
                    onClick={onClick}
                    disabled={disabled}
                >
                    {value}
                </button>
            </div>
        </>
    );
};