import {useState, useEffect, useRef} from "react";
import {flushSync} from "react-dom";
import axios from "../../axios-client.js";
import Batch from "./Batch.jsx";

const BATCH = 10;
const MAX_WINDOW = BATCH * 2;


export default function Content({slug, notesVersion, onEditNote}) {
    const [notes, setNotes] = useState([]);
    const [hasEarlier, setHasEarlier] = useState(false);
    const [hasNewer, setHasNewer] = useState(false);
    const [loadingEarlier, setLoadingEarlier] = useState(false);
    const [loadingNewer, setLoadingNewer] = useState(false);
    const isAtBottomRef = useRef(true);
    const loadingEarlierRef = useRef(false);
    const loadingNewerRef = useRef(false);
    const lastLoadTimeRef = useRef(0);
    const containerRef = useRef(null);

    const scrollToBottom = () => {
        const el = containerRef.current;
        if (el) el.scrollTo(0, el.scrollHeight);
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
                if (!data?.length) {
                    loadingEarlierRef.current = false;
                    setLoadingEarlier(false);
                    setHasEarlier(false);
                    lastLoadTimeRef.current = Date.now();
                    return;
                }

                const combined = [...data, ...snapshot];
                const newNotes = combined.length > MAX_WINDOW ? combined.slice(0, MAX_WINDOW) : combined;

                const el = containerRef.current;
                const scrollHeightBefore = el ? el.scrollHeight : 0;
                const scrollTopBefore = el ? el.scrollTop : 0;

                flushSync(() => {
                    setNotes(newNotes);
                    setHasEarlier(data.length >= BATCH);
                    if (combined.length > MAX_WINDOW) setHasNewer(true);
                });

                if (el) el.scrollTo(0, scrollTopBefore + (el.scrollHeight - scrollHeightBefore));

                loadingEarlierRef.current = false;
                setLoadingEarlier(false);
                lastLoadTimeRef.current = Date.now();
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
                if (!data?.length) {
                    loadingNewerRef.current = false;
                    setLoadingNewer(false);
                    setHasNewer(false);
                    lastLoadTimeRef.current = Date.now();
                    return;
                }

                const combined = [...snapshot, ...data];
                const newNotes = combined.length > MAX_WINDOW ? combined.slice(-MAX_WINDOW) : combined;

                flushSync(() => {
                    setNotes(newNotes);
                    setHasNewer(data.length >= BATCH);
                    if (combined.length > MAX_WINDOW) setHasEarlier(true);
                });

                loadingNewerRef.current = false;
                setLoadingNewer(false);
                lastLoadTimeRef.current = Date.now();
            });
    };

    const handleScroll = () => {
        const el = containerRef.current;
        if (!el) return;

        // Set 500ms delay
        if (Date.now() - lastLoadTimeRef.current < 500) return;

        const scrollTop = el.scrollTop;
        const distFromBottom = el.scrollHeight - scrollTop - el.clientHeight;
        isAtBottomRef.current = distFromBottom < 50;

        if (distFromBottom < 60 && hasNewer   && !loadingNewerRef.current  && !loadingEarlierRef.current) loadNewerNotes();
        else if (scrollTop < 60 && hasEarlier && !loadingEarlierRef.current && !loadingNewerRef.current)  loadEarlierNotes();
    };

    const handleScrollRef = useRef(handleScroll);
    handleScrollRef.current = handleScroll;

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const onScroll = () => handleScrollRef.current();
        el.addEventListener('scroll', onScroll);
        return () => el.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!hasEarlier || loadingEarlierRef.current) return;
        const el = containerRef.current;
        if (el && el.scrollHeight <= el.clientHeight + 60) loadEarlierNotes();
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
        <article ref={containerRef} className="content flex">
            {loadingEarlier && <div className="notes-loading">Loading earlier notes…</div>}
            <div className="content-spacer" />
            {batches.map((batch, batchIndex) => (
                <Batch
                    key={batch[0].db_id ?? batch[0].id}
                    notes={batch}
                    prevLastNote={batchIndex === 0 ? null : batches[batchIndex - 1].at(-1)}
                    onRefresh={() => loadNotes(false)}
                    onEditNote={onEditNote}
                />
            ))}
            {loadingNewer && <div className="notes-loading">Loading newer notes…</div>}
        </article>
    );
}
