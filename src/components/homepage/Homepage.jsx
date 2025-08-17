import {useEffect, useState} from "react";
import {Navigate} from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";
import Content from "./Content.jsx";
import Footer from "./Footer.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";
import axios from "../../axios-client.js";
import SignIn from "../login/SignIn.jsx";

export default function Homepage() {
    const {user, token, setUser} = use_state_context(),
          [channels, setChannels] = useState(null);
    var channel = [];

    if (!token) return <Navigate to="/sign-in"/>;
    window.channel_slug = new URL(window.location.href).hash.substring(1);

    if (channels === null) {
        if (window.channel_slug === '') {
            const get_slug = async () => {
                await axios.get('/channel-slug', {withCredentials: false})
                    .then(({data}) => {
                        window.location.href = '/#' + data.slug;
                    });
            }
            get_slug();
        }

        else {
            axios.get('/channels', {withCredentials: false})
                .then(({data}) => {
                    setChannels(data);
                });
        }
    }

    else channel = channels.find(i => i.slug === window.channel_slug);

    return (
        <main className="flex">
            <Sidebar channels={channels}></Sidebar>
            <div className="flex">
                <Header channel={channel}></Header>
                <Content></Content>
                <Footer></Footer>
            </div>
        </main>
    );
}
