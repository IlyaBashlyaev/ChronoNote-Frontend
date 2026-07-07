import {useState, useEffect} from "react";
import ToggleSidebar from "./ToggleSidebar.jsx";
import Button from "../Button.jsx";
import Channel from "./Channel.jsx";
import Modal from "./Modal.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";
import axios from "../../axios-client.js";
import {Navigate} from "react-router-dom";

export default function Sidebar({channels, onRefresh}) {
    const {user, setUser, setToken} = use_state_context(),
          [active, setActive] = useState(false),
          [width, setWidth] = useState(window.innerWidth),
          [slug, setSlug] = useState(location.hash.slice(1)),
          [lastNotes, setLastNotes] = useState({}),
          [createModal, setCreateModal] = useState(false),
          [search, setSearch] = useState(''),
          handle_click = () => setActive(!active);

    useEffect(() => {
        if (!channels) return;
        channels.forEach(channel => {
            axios.get('/notes/last', {params: {slug: channel.slug}, withCredentials: false})
                .then(({data: note}) => {
                    if (note) setLastNotes(prev => ({...prev, [channel.slug]: note}));
                });
        });
    }, [channels]);

    if (slug !== location.hash.slice(1)) return (<Navigate to={'/c/#' + slug}/>);
    window.addEventListener('resize', () => setWidth(window.innerWidth));

    const sign_out = event => {
        event.preventDefault();
        axios.post('/sign-out', {}, {withCredentials: false}).then(() => {
            setUser({});
            setToken(null);
        });
    };

    const createChannel = ({name, emoji}) => {
        axios.post('/channels', {name, emoji}, {withCredentials: false})
            .then(() => {setCreateModal(false); onRefresh();});
    };

    return (<>
        {(active || width > 1200) && <>
            {width <= 1200 && <div className="bg full-screen"></div>}
            <aside className="flex">
                <div className="sidebar-content flex">
                    <h1 style={{'textAlign': 'center'}}>ChronoNote</h1>
                    <div className="search flex">
                        <input placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)}/>
                        <Button fa_icon="plus" bg_color="blue" onClick={() => setCreateModal(true)}></Button>
                    </div>
                    <h3>All channels</h3>
                    <article className="channels flex">
                        {channels && channels.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map(channel => (
                            <Channel
                                key={channel.slug}
                                channel={channel}
                                isSelected={channel.slug === location.hash.slice(1)}
                                lastNote={lastNotes[channel.slug]}
                                onClick={() => setSlug(channel.slug)}
                                onRefresh={onRefresh}
                            />
                        ))}
                    </article>
                </div>
                <div className="account flex">
                    <b>{user.name}</b>
                    <a onClick={sign_out}>Sign out</a>
                </div>
            </aside>
            {width <= 1200 && <ToggleSidebar type="xmark" margin_left="300px" onClick={handle_click}></ToggleSidebar>}
        </>}

        {!active && width <= 1200 && <ToggleSidebar type="bars" margin_left="0px" onClick={handle_click}></ToggleSidebar>}

        {createModal && (
            <Modal
                title="Create channel"
                fields={[
                    {name: 'name', label: 'Name', placeholder: 'Channel name'},
                    {name: 'emoji', label: 'Emoji', placeholder: '😀'},
                ]}
                onSubmit={createChannel}
                onClose={() => setCreateModal(false)}
            />
        )}
    </>);
}
