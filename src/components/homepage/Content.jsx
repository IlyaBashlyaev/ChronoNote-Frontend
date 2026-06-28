import {useState, useEffect, useRef} from "react";
import {flushSync} from "react-dom";
import axios from "../../axios-client.js";
import Batch from "./Batch.jsx";

const BATCH = 10;
const MAX_WINDOW = BATCH * 2;

const noteTop    = id => document.querySelector(`[data-note-id="${id}"]`)?.getBoundingClientRect().top    ?? 0;
const noteBottom = id => document.querySelector(`[data-note-id="${id}"]`)?.getBoundingClientRect().bottom ?? 0;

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

                const combined = [...data, ...snapshot];
                const newNotes = combined.length > MAX_WINDOW ? combined.slice(0, MAX_WINDOW) : combined;
                const anchorId = snapshot[0].db_id ?? snapshot[0].id;

                flushSync(() => {
                    setNotes(newNotes);
                    setHasEarlier(data.length >= BATCH);
                    if (combined.length > MAX_WINDOW) setHasNewer(true);
                });

                // <Begin of old batch>: first note of the old batch at viewport top.
                window.scrollTo(0, window.scrollY + noteTop(anchorId));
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
                const anchorId = snapshot[snapshot.length - 1].db_id ?? snapshot[snapshot.length - 1].id;

                flushSync(() => {
                    setNotes(newNotes);
                    setHasNewer(data.length >= BATCH);
                    if (combined.length > MAX_WINDOW) setHasEarlier(true);
                });

                // <End of old batch> - window.innerHeight: last note of the old
                // batch sitting at the bottom of the viewport.
                window.scrollTo(0, window.scrollY + noteBottom(anchorId) - window.innerHeight);
            });
    };

    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const distFromBottom = document.documentElement.scrollHeight - scrollTop - window.innerHeight;
        isAtBottomRef.current = distFromBottom < 50;

        const atTop = scrollTop < 60;
        const atBottom = distFromBottom < 60;

        // Mutually exclusive: when the page is short both flags can be true
        // simultaneously — treat that as "at top" and let the auto-fill effect handle it.
        if (atTop && !atBottom && hasEarlier && !loadingEarlierRef.current) loadEarlierNotes();
        if (atBottom && !atTop && hasNewer   && !loadingNewerRef.current)   loadNewerNotes();
    };

    const handleScrollRef = useRef(handleScroll);
    handleScrollRef.current = handleScroll;

    useEffect(() => {
        const onScroll = () => handleScrollRef.current();
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!hasEarlier || loadingEarlierRef.current) return;
        if (document.documentElement.scrollHeight <= window.innerHeight + 60) loadEarlierNotes();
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

    const batches = [];
    for (let i = 0; i < notes.length; i += BATCH) batches.push(notes.slice(i, i + BATCH));

    return (
        <article className="content flex">
            {loadingEarlier && <div className="notes-loading">Loading earlier notes…</div>}
            <div className="content-spacer" />
            {batches.map((batch, batchIndex) => (
                <Batch
                    key={batch[0].db_id ?? batch[0].id}
                    notes={batch}
                    prevLastNote={batchIndex === 0 ? null : batches[batchIndex - 1].at(-1)}
                    onRefresh={() => loadNotes(false)}
                />
            ))}
            {loadingNewer && <div className="notes-loading">Loading newer notes…</div>}
        </article>
    );
}
