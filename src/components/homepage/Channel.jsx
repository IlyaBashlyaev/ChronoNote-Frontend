import {useState} from "react";
import axios from "../../axios-client.js";
import ContextMenu from "./ContextMenu.jsx";
import Modal from "./Modal.jsx";

export default function Channel({channel, isSelected, lastNote, onClick, onRefresh}) {
    const [contextMenu, setContextMenu] = useState(null);
    const [modal, setModal] = useState(null);

    const formatTime = dateString => {
        const d = new Date(dateString);
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    };

    const truncateMessage = content => {
        if (!content) return '';
        return content.length > 10 ? content.slice(0, 10) + '...' : content;
    };

    const handleContextMenu = e => {
        e.preventDefault();
        setContextMenu({x: e.clientX, y: e.clientY});
    };

    const updateEmoji = ({emoji}) => {
        axios.put('/channels/icon', {id: channel.id, emoji}, {withCredentials: false})
            .then(() => {setModal(null); onRefresh();});
    };

    const updateName = ({name}) => {
        axios.put('/channels/name', {id: channel.id, name}, {withCredentials: false})
            .then(() => {setModal(null); onRefresh();});
    };

    const deleteChannel = () => {
        axios.delete('/channels', {data: {id: channel.id}, withCredentials: false})
            .then(() => onRefresh());
    };

    const contextItems = [
        {label: 'Change emoji', action: () => setModal('emoji')},
        {label: 'Rename', action: () => setModal('name')},
        {label: 'Remove', action: deleteChannel},
    ];

    return (
        <section
            className={isSelected ? 'flex selected' : 'flex'}
            onClick={onClick}
            onContextMenu={handleContextMenu}
        >
            <div className="channel-emoji">{channel.emoji || '📁'}</div>
            <div className="channel-name">
                <h4>{channel.name}</h4><br/>
                <span>{truncateMessage(lastNote?.content)}</span>
            </div>
            <div>
                {lastNote && formatTime(lastNote.created_at) !== 'NaN:NaN'
                    ? formatTime(lastNote.created_at)
                    : ''}
            </div>

            {contextMenu && (
                <ContextMenu
                    items={contextItems}
                    position={contextMenu}
                    onClose={() => setContextMenu(null)}
                />
            )}

            {modal === 'emoji' && (
                <Modal
                    title="Change emoji"
                    fields={[{name: 'emoji', label: 'Emoji', defaultValue: channel.emoji ?? ''}]}
                    onSubmit={updateEmoji}
                    onClose={() => setModal(null)}
                />
            )}

            {modal === 'name' && (
                <Modal
                    title="Rename channel"
                    fields={[{name: 'name', label: 'Name', placeholder: 'Channel name', defaultValue: channel.name}]}
                    onSubmit={updateName}
                    onClose={() => setModal(null)}
                />
            )}
        </section>
    );
}
