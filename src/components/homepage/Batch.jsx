import Note from "./Note.jsx";

export default function Batch({notes, prevLastNote, onRefresh, onEditNote}) {
    return (
        <section>
            {notes.map((note, index) => {
                const prevNote = index === 0 ? prevLastNote : notes[index - 1];
                return (
                    <Note
                        key={note.db_id ?? note.id}
                        data-note-id={note.db_id ?? note.id}
                        note={note}
                        showDate={
                            prevNote == null ||
                            prevNote.created_at.split(' ')[0] !== note.created_at.split(' ')[0]
                        }
                        onRefresh={onRefresh}
                        onEditNote={onEditNote}
                    />
                );
            })}
        </section>
    );
}