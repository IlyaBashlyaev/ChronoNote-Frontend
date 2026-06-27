import Button from "../Button.jsx";
import {useEffect, useRef, useState} from "react";
import axios from "../../axios-client.js";
import {use_state_context} from "../../context/ContextProvider.jsx";

export default function Footer({channel, onNoteCreated}) {
    const {user} = use_state_context(),
          textareaRef = useRef(null),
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

    const create_note = () => {
        const content = textareaRef.current.value.trim();
        if (!content || !channel) return;

        const payload = {
            'type': 'text',
            'content': content,
            'channel_id': channel.id,
            'user_id': user.id
        };

        axios.post('/notes/create', payload, {withCredentials: false})
            .then(({data}) => {
                if (data.success) {
                    textareaRef.current.value = '';
                    handleInput();
                    onNoteCreated();
                }
            });
    };

    const handleKeyDown = e => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            create_note();
        }
    };

    return (
        <footer className="flex">
            <textarea
                ref={textareaRef}
                placeholder="Write a note..."
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                style={{height: height + 'px'}}
            ></textarea>
            <Button fa_icon="microphone" color="gray"></Button>
            <Button fa_icon="link" color="gray"></Button>
            <Button text="Send" fa_icon="paper-plane" bg_color="blue" type="submit" onClick={create_note}></Button>
        </footer>
    );
}
