import {useState, useEffect} from "react";
import axios from "../../axios-client.js";
import Note from "./Note.jsx";

export default function Content() {
    const [notes, setNotes] = useState(null);

    const loadNotes = () => {
        axios.get('/notes?slug=' + window.location.hash.slice(1), {withCredentials: false})
            .then(({data}) => setNotes(data));
    };

    useEffect(() => {loadNotes();}, []);

    return (
        <article className="content flex">
            <div className="content-spacer" />
            {notes && notes.map((note, index) => (
                <Note
                    key={note.db_id ?? note.id}
                    note={note}
                    showDate={index === 0 || notes[index - 1].created_at.split(' ')[0] !== note.created_at.split(' ')[0]}
                    onRefresh={loadNotes}
                />
            ))}
        </article>
    );
}
