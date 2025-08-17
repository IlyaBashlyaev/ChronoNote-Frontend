import Button from "../Button.jsx";
import {useEffect, useRef, useState} from "react";

export default function Footer() {
    const textareaRef = useRef(null),
          [height, setHeight] = useState(20);

    const handleInput = () => {
        const el = textareaRef.current;
        if (el) {
            el.style.height = 'auto';
            const height_new = Math.min(el.scrollHeight, 390);
            setHeight(height_new);
            el.style.height = height_new + 'px';
            el.parentNode.style.height = Math.max(height_new + 20, 60) + 'px';
        }
    };
    useEffect(() => handleInput(), []);

    const make_note = () => {

    };

    return (
        <footer className="flex" onSubmit={make_note()}>
            <textarea ref={textareaRef} placeholder="Write a note..." onInput={handleInput} style={{height: height + 'px'}}></textarea>
            <Button fa_icon="microphone" color="gray"></Button>
            <Button fa_icon="link" color="gray"></Button>
            <Button text="Send" fa_icon="paper-plane" bg_color="blue" type="submit"></Button>
        </footer>
    );
}
