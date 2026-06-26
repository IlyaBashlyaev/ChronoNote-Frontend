import {useState, useEffect} from "react";
import axios from "../../axios-client.js";

export default function Content() {
    const [notes, setNotes] = useState(null);

    useEffect(() => {
        axios.get('/notes?slug=' + window.location.hash.slice(1), {withCredentials: false})
            .then(({data}) => {
                setNotes(data);
            });
    }, []);

    let dates = notes ? notes.map(note => note.created_at.split(' ')[0]) : null;

    return (
        <article className="content flex">
            {notes && notes.map(note => (
                <div key={note.id}>
                    {
                        dates[dates.length - note.id] !== dates[dates.length - note.id - 1] &&
                        <div className="note-date flex flex-center">
                            <div className="node-date-content">
                                {note.created_at.split(' ')[0]}
                            </div>
                        </div>
                    }

                    <section className="note flex">
                        <div className="note-text">{note.content}</div>
                        <div className="note-info">{
                            note.created_at.split(' ')[1].split(':')[0] + ':' +
                            note.created_at.split(' ')[1].split(':')[1]
                        }</div>
                        {/*<div className="note-info"><i>edited</i>&nbsp;&nbsp;9:41</div>*/}
                    </section>
                </div>
            ))}
        </article>
    );
}
