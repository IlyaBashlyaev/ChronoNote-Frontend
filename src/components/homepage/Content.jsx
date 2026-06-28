import {useState, useEffect, useRef} from "react";
import axios from "../../axios-client.js";
import Note from "./Note.jsx";

const BATCH = 10;
const MAX_WINDOW = BATCH * 2;

export default function Content({slug, notesVersion}) {
    const [notes, setNotes] = useState([]);
    const [hasEarlier, setHasEarlier] = useState(false);
    const [hasNewer, setHasNewer] = useState(false);
    const [loadingEarlier, setLoadingEarlier] = useState(false);
    const [loadingNewer, setLoadingNewer] = useState(false);
    const isAtBottomRef = useRef(true);
    const loadingEarlierRef = useRef(false);
    const loadingNewerRef = useRef(false);

    const scrollToBottom = () => {
        window.scrollTo(0, document.documentElement.scrollHeight);
    };

    const loadNotes = (scrollBottom = false) => {
        if (!slug) return;
        axios.get('/notes', {params: {slug}, withCredentials: false})
            .then(({data}) => {
                const list = data ?? [];
                setNotes(list);
                setHasEarlier(list.length >= BATCH);
                setHasNewer(false);
                if (scrollBottom) requestAnimationFrame(scrollToBottom);
            });
    };

    const loadEarlierNotes = () => {
        if (loadingEarlierRef.current || !hasEarlier || !notes.length) return;
        loadingEarlierRef.current = true;
        setLoadingEarlier(true);

        const before = notes[0].created_at;
        const snapshot = notes;

        axios.get('/notes/earlier', {params: {slug, before}, withCredentials: false})
            .then(({data}) => {
                loadingEarlierRef.current = false;
                setLoadingEarlier(false);
                if (!data?.length) { setHasEarlier(false); return; }

                const prevScrollHeight = document.documentElement.scrollHeight;
                const combined = [...data, ...snapshot];
                const newNotes = combined.length > MAX_WINDOW ? combined.slice(0, MAX_WINDOW) : combined;

                setNotes(newNotes);
                setHasEarlier(data.length >= BATCH);
                if (combined.length > MAX_WINDOW) setHasNewer(true);
                // Shift scroll down by the height the prepended notes added so
                // the user keeps seeing the same notes they were looking at.
                requestAnimationFrame(() => {
                    window.scrollTo(0, window.scrollY + document.documentElement.scrollHeight - prevScrollHeight);
                });
            });
    };

    const loadNewerNotes = () => {
        if (loadingNewerRef.current || !hasNewer || !notes.length) return;
        loadingNewerRef.current = true;
        setLoadingNewer(true);

        const after = notes[notes.length - 1].created_at;
        const snapshot = notes;

        axios.get('/notes/newer', {params: {slug, after}, withCredentials: false})
            .then(({data}) => {
                loadingNewerRef.current = false;
                setLoadingNewer(false);
                if (!data?.length) { setHasNewer(false); return; }

                const combined = [...snapshot, ...data];
                const newNotes = combined.length > MAX_WINDOW ? combined.slice(-MAX_WINDOW) : combined;

                setNotes(newNotes);
                setHasNewer(data.length >= BATCH);
                if (combined.length > MAX_WINDOW) setHasEarlier(true);
                // Stay pinned to the bottom after the window slides forward.
                requestAnimationFrame(() => {
                    window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight);
                });
            });
    };

    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const distFromBottom = document.documentElement.scrollHeight - scrollTop - window.innerHeight;
        isAtBottomRef.current = distFromBottom < 50;
        if (scrollTop < 50 && hasEarlier && !loadingEarlierRef.current) loadEarlierNotes();
        if (distFromBottom < 50 && hasNewer && !loadingNewerRef.current) loadNewerNotes();
    };

    // Keep a ref so the window listener always calls the latest handleScroll
    // (with fresh hasEarlier/hasNewer closure values) without re-attaching.
    const handleScrollRef = useRef(handleScroll);
    handleScrollRef.current = handleScroll;

    useEffect(() => {
        const onScroll = () => handleScrollRef.current();
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // If the page isn't tall enough to scroll, onScroll never fires.
    // Back-fill with earlier notes until the page becomes scrollable.
    useEffect(() => {
        if (!hasEarlier || loadingEarlierRef.current) return;
        if (document.documentElement.scrollHeight <= window.innerHeight + 50) loadEarlierNotes();
    }, [hasEarlier, notes.length]);

    useEffect(() => {
        setNotes([]);
        setHasEarlier(false);
        setHasNewer(false);
        loadNotes(true);
    }, [slug]);

    useEffect(() => {
        if (notesVersion > 0) loadNotes(true);
    }, [notesVersion]);

    return (
        <article className="content flex">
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
            {loadingNewer && <div className="notes-loading">Loading newer notes…</div>}
        </article>
    );
}
