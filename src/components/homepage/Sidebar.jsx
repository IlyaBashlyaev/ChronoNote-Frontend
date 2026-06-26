import {useState, useEffect} from "react";
import ToggleSidebar from "./ToggleSidebar.jsx";
import Button from "../Button.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";
import axios from "../../axios-client.js";
import {Navigate} from "react-router-dom";

export default function Sidebar(data = []) {
    const {user, setUser, setToken} = use_state_context(),
          [active, setActive] = useState(false),
          [width, setWidth] = useState(window.innerWidth),
          [slug, setSlug] = useState(location.hash.slice(1)),
          [lastNotes, setLastNotes] = useState({}),
          handle_click = () => setActive(!active);

    useEffect(() => {
        if (!data.channels) return;
        data.channels.forEach(channel => {
            axios.get('/notes/last', {params: {slug: channel.slug}, withCredentials: false})
                .then(({data: note}) => {
                    if (note) setLastNotes(prev => ({...prev, [channel.slug]: note}));
                });
        });
    }, [data.channels]);

    const formatTime = dateString => {
        const d = new Date(dateString);
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    };

    const truncateMessage = content => {
        if (!content) return '';
        return content.length > 10 ? content.slice(0, 10) + '...' : content;
    };

    if (slug !== location.hash.slice(1)) return (<Navigate to={'/c/#' + slug}/>);
    window.addEventListener('resize', () => setWidth(window.innerWidth));

    const sign_out = event => {
        event.preventDefault();

        axios.post('/sign-out', {}, {withCredentials: false}).then(() => {
            setUser({});
            setToken(null);
        });
    };

    return (<>
        {(active || width > 1200) && <>
            {width <= 1200 && <div className="bg full-screen"></div>}
            <aside className="flex">
                <div className="sidebar-content flex">
                    <h1 style={{'textAlign': 'center'}}>ChronoNote</h1>
                    <div className="search flex">
                        <input placeholder="Search notes..."/>
                        <Button fa_icon="plus" bg_color="blue"></Button>
                    </div>
                    <h3>All channels</h3>
                    <article className="channels flex">
                        {data && <> {data.channels && <>
                            {data.channels.map(channel => (
                                <section
                                    className={channel.slug === location.hash.slice(1) ? 'flex selected' : 'flex'}
                                    key={channel.slug}
                                    onClick={() => setSlug(channel.slug)}// window.location.href = '/c/#' + channel.slug}
                                >
                                    <img src={channel.icon_url} alt=""/>
                                    <div className="channel-name">
                                        <h4>{channel.name}</h4><br/>
                                        <span>{truncateMessage(lastNotes[channel.slug]?.content)}</span>
                                    </div>
                                    <div>{lastNotes[channel.slug] ? formatTime(lastNotes[channel.slug].created_at) : ''}</div>
                                </section>
                            ))}
                        </>} </>}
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
    </>);
}
