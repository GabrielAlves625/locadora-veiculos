interface InputProps {
    id?: string;
    name?: string;
    label: string;
    visible?: boolean;
    type: "text" | "number" | "email" | "password" | "date" | "datetime-local";
    value: string;
    placeholder?: string;
    disabled?: boolean;
    error?: string;
    size?: 'sm' | 'lg';
    onChange: (value: string) => void;
}

export const Input = ({
    id, name, label, visible = true, type, value,
    placeholder = '', disabled = false, error, size, onChange
}: InputProps) => {
    return (
        <>
            <div className="d-grid">
                {visible && (
                    <label htmlFor={id ?? name} className="form-label">
                        {label}
                    </label>
                )}

                <input
                    id={id ?? name}
                    name={name ?? id}
                    type={type}
                    className={`form-control mb-1 ${size ? `form-control-${size}` : ''} ${error ? 'is-invalid' : ''}`}
                    value={value}
                    placeholder={placeholder}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.value)}
                />

                {error && (
                    <div className="invalid-feedback d-block mb-2">
                        {error}
                    </div>
                )}
            </div>
        </>
    );
};