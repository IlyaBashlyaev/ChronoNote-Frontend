import {useState} from "react";
import axios from "../../axios-client.js";
import ContextMenu from "./ContextMenu.jsx";

export default function Note({note, showDate, onRefresh, onEditNote, ...props}) {
    const [contextMenu, setContextMenu] = useState(null);

    const handleContextMenu = e => {
        e.preventDefault();
        setContextMenu({x: e.clientX, y: e.clientY});
    };

    const deleteNote = () => {
        axios.delete('/notes', {data: {db_id: note.db_id, created_at: note.created_at}, withCredentials: false})
            .then(() => onRefresh());
    };

    const contextItems = [
        {label: 'Edit', action: () => { setContextMenu(null); onEditNote(note); }},
        {label: 'Remove', action: deleteNote},
    ];

    const timeStr = note.created_at.split(' ')[1].split(':').slice(0, 2).join(':');

    return (
        <div {...props}>
            {showDate && (
                <div className="note-date flex flex-center">
                    <div className="node-date-content">{note.created_at.split(' ')[0]}</div>
                </div>
            )}
            <section className="note flex" onContextMenu={handleContextMenu}>
                <div className="note-text">{note.content}</div>
                <div className="note-info">{timeStr}{note.updated_at > note.created_at && <>&nbsp;<i>(edited)</i></>}</div>

                {contextMenu && (
                    <ContextMenu
                        items={contextItems}
                        position={contextMenu}
                        onClose={() => setContextMenu(null)}
                    />
                )}
            </section>
        </div>
    );
}
