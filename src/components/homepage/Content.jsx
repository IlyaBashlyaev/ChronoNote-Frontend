import {useState} from "react";
import axios from "../../axios-client.js";

export default function Content() {
    const [notes, setNotes] = useState(null);

    if (notes === null) {
        axios.get('/notes?slug=' + window.channel_slug, {withCredentials: false})
            .then(({data}) => {
                setNotes(data);
            });
    }

    return (
        <article className="content flex">
            {notes && notes.map(note => (
                <section
                    className="note flex"
                    key={note.id}
                >
                    <div className="note-text">{note.content}</div>
                    <div className="note-info">{
                        note.created_at.split(' ')[1].split(':')[0] + ':' +
                        note.created_at.split(' ')[1].split(':')[1]
                    }</div>
                    {/*<div className="note-info"><i>edited</i>&nbsp;&nbsp;9:41</div>*/}
                </section>
            ))}
        </article>
    );
}
