import {useEffect, useRef} from "react";

export default function ContextMenu({items, position, onClose}) {
    const menuRef = useRef(null);

    useEffect(() => {
        const handle = e => {
            if (menuRef.current && !menuRef.current.contains(e.target)) onClose();
        };
        document.addEventListener('mousedown', handle);
        return () => document.removeEventListener('mousedown', handle);
    }, [onClose]);

    return (
        <ul className="context-menu" ref={menuRef} style={{top: position.y, left: position.x}}>
            {items.map(item => (
                <li key={item.label} onClick={() => {item.action(); onClose();}}>
                    {item.label}
                </li>
            ))}
        </ul>
    );
}
