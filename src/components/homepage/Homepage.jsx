import {useState} from "react";
import {Navigate} from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";
import Content from "./Content.jsx";
import Footer from "./Footer.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";
import axios from "../../axios-client.js";

export default function Homepage() {
    const {token} = use_state_context(),
          [channels, setChannels] = useState(null),
          [notesVersion, setNotesVersion] = useState(0),
          [editingNote, setEditingNote] = useState(null);

    if (!token) return <Navigate to="/sign-in"/>;

    const loadChannels = () => {
        axios.get('/channels', {withCredentials: false})
            .then(({data}) => setChannels(data));
    };

    if (channels === null) {
        if (location.hash === '') {
            const get_slug = async () => {
                await axios.get('/channels/slug', {withCredentials: false})
                    .then(({data}) => { window.location.href = '/#' + data.slug; });
            };
            get_slug();
        } else {
            loadChannels();
        }
    }

    const channel = channels ? channels.find(i => i.slug === location.hash.slice(1)) : null;

    return (
        <main className="flex">
            <Sidebar channels={channels} onRefresh={loadChannels}></Sidebar>
            <div className="flex">
                <Header channel={channel}></Header>
                <Content slug={channel?.slug} notesVersion={notesVersion} onEditNote={setEditingNote}></Content>
                <Footer channel={channel} onNoteCreated={() => setNotesVersion(v => v + 1)} editingNote={editingNote} onEditSaved={() => { setEditingNote(null); setNotesVersion(v => v + 1); }}></Footer>
            </div>
        </main>
    );
}
