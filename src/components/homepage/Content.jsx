import {useState, useEffect, useRef} from "react";
import axios from "../../axios-client.js";
import Note from "./Note.jsx";

export default function Content({slug, notesVersion}) {
    const [notes, setNotes] = useState([]);
    const [hasEarlier, setHasEarlier] = useState(false);
    const [loadingEarlier, setLoadingEarlier] = useState(false);
    const articleRef = useRef(null);
    const isAtBottomRef = useRef(true);
    const loadingEarlierRef = useRef(false);

    const scrollToBottom = () => {
        const el = articleRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    };

    const loadNotes = (scrollBottom = false) => {
        if (!slug) return;
        axios.get('/notes', {params: {slug}, withCredentials: false})
            .then(({data}) => {
                const list = data ?? [];
                setNotes(list);
                setHasEarlier(list.length >= 20);
                if (scrollBottom) requestAnimationFrame(scrollToBottom);
            });
    };

    const loadEarlierNotes = () => {
        if (loadingEarlierRef.current || !hasEarlier || !notes.length) return;
        loadingEarlierRef.current = true;
        setLoadingEarlier(true);

        const el = articleRef.current;
        const before = notes[0].created_at;

        axios.get('/notes/earlier', {params: {slug, before}, withCredentials: false})
            .then(({data}) => {
                loadingEarlierRef.current = false;
                setLoadingEarlier(false);
                if (!data?.length) { setHasEarlier(false); return; }
                setHasEarlier(data.length >= 20);

                // Preserve the user's scroll position after prepending notes.
                const prevScrollHeight = el.scrollHeight;
                setNotes(prev => [...data, ...prev]);
                requestAnimationFrame(() => {
                    el.scrollTop = el.scrollHeight - prevScrollHeight;
                });
            });
    };

    const handleScroll = () => {
        const el = articleRef.current;
        if (!el) return;
        isAtBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
        if (el.scrollTop < 50 && hasEarlier && !loadingEarlierRef.current) loadEarlierNotes();
    };

    // Reload and scroll to bottom whenever the channel changes.
    useEffect(() => {
        setNotes([]);
        setHasEarlier(false);
        loadNotes(true);
    }, [slug]);

    // A new note was created by the user — reload and scroll to bottom.
    // If the user had scrolled up, still pull them to the bottom: it's their own note.
    useEffect(() => {
        if (notesVersion > 0) loadNotes(true);
    }, [notesVersion]);

    return (
        <article className="content flex" ref={articleRef} onScroll={handleScroll}>
            {loadingEarlier && <div className="notes-loading">Loading earlier notes…</div>}
            <div className="content-spacer" />
            {notes.map((note, index) => (
                <Note
                    key={note.db_id ?? note.id}
                    note={note}
                    showDate={
                        index === 0 ||
                        notes[index - 1].created_at.split(' ')[0] !== note.created_at.split(' ')[0]
                    }
                    onRefresh={() => loadNotes(false)}
                />
            ))}
        </article>
    );
}
