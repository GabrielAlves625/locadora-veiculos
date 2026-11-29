interface InputProps {
    id?: string;
    label: string;
    visible?: boolean;
    type: 'text' | 'number' | 'email' | 'password' | 'date'
    value: string;  
    placeholder?: string;
    disabled?: boolean;
    error?: string;
    size?: 'sm' | 'lg';
    onChange: (value: string) => void;
}

export const Input = ({ id, label, visible = true, type, value, placeholder = '', disabled = false, error, size, onChange }: InputProps) => {
    return (
        <>
            <div className="d-grid">
                {visible && <label htmlFor={id} className="form-label">{label}</label>}
                <input 
                    id={id}
                    type={type} 
                    className={`form-control mb-1 ${size ? `form-control-${size}` : ''} ${error ? 'is-invalid' : ''}`}
                    value={value} 
                    placeholder={placeholder} 
                    disabled={disabled} 
                    onChange={(e) => onChange(e.target.value)} 
                />
                {error && <div className="invalid-feedback d-block mb-2">{error}</div>}
            </div>
        </>
    );
};