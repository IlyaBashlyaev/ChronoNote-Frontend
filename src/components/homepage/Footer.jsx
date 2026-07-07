import Button from "../Button.jsx";
import {useEffect, useRef, useState} from "react";
import axios from "../../axios-client.js";
import {use_state_context} from "../../context/ContextProvider.jsx";

export default function Footer({channel, onNoteCreated, editingNote, onEditSaved}) {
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

    useEffect(() => {
        if (!editingNote) return;
        const el = textareaRef.current;
        if (!el) return;
        el.value = editingNote.content;
        handleInput();
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
    }, [editingNote]);

    const submit = () => {
        const content = textareaRef.current.value.trim();
        if (!content) return;

        if (editingNote) {
            axios.put('/notes', {db_id: editingNote.db_id, content, created_at: editingNote.created_at}, {withCredentials: false})
                .then(() => {
                    textareaRef.current.value = '';
                    handleInput();
                    onEditSaved();
                });
            return;
        }

        if (!channel) return;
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
            submit();
        }
    };

    return (
        <footer className="flex">
            <textarea
                ref={textareaRef}
                placeholder={editingNote ? 'Edit note…' : 'Write a note…'}
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                style={{height: height + 'px'}}
            ></textarea>
            <Button fa_icon="microphone" bg_color="gray" display="none"></Button>
            <Button fa_icon="link" bg_color="gray" display="none"></Button>
            <Button text={editingNote ? 'Save' : 'Send'} fa_icon={editingNote ? 'floppy-disk' : 'paper-plane'} bg_color="blue" type="submit" onClick={submit}></Button>
        </footer>
    );
}
