import {useState} from "react";
import {createPortal} from "react-dom";
import Button from "../Button.jsx";

export default function Modal({title, fields, onSubmit, onClose}) {
    const [formData, setFormData] = useState(
        fields.reduce((acc, f) => ({...acc, [f.name]: f.defaultValue ?? ''}), {})
    );

    const handleChange = (name, value) => setFormData(prev => ({...prev, [name]: value}));

    return createPortal(
        <div className="modal-overlay flex flex-center" onClick={onClose}>
            <div className="modal flex" onClick={e => e.stopPropagation()}>
                <h3>{title}</h3>
                {fields.map(field => (
                    <div key={field.name} className="modal-field flex">
                        <label>{field.label}</label>
                        <input
                            type={field.type ?? 'text'}
                            placeholder={field.placeholder ?? ''}
                            value={formData[field.name]}
                            onChange={e => handleChange(field.name, e.target.value)}
                        />
                    </div>
                ))}
                <div className="modal-actions flex">
                    <Button text="Cancel" onClick={onClose}/>
                    <Button text="Save" bg_color="blue" onClick={() => onSubmit(formData)}/>
                </div>
            </div>
        </div>,
        document.body
    );
}
