interface SelectProps {
    label: string;
    name: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    error?: string;
    disabled?: boolean;
}

export const Select = ({
    label,
    name,
    value,
    options,
    onChange,
    error,
    disabled = false
}: SelectProps) => {
    return (
        <div className="mb-3">
            <label htmlFor={name} className="form-label">
                {label}
            </label>

            <select
                id={name}
                name={name}
                className={`form-select ${error ? "is-invalid" : ""}`}
                value={value}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="">Selecione...</option>

                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            {error && (
                <div className="invalid-feedback">{error}</div>
            )}
        </div>
    );
};