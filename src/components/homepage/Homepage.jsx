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

    if (channels === null) {
        if (location.hash === '') {
            const get_slug = async () => {
                await axios.get('/channels/slug', {withCredentials: false})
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

    else channel = channels.find(i => i.slug === location.hash.slice(1));

    return (
        <main className="flex">
            <Sidebar channels={channels}></Sidebar>
            <div className="flex">
                <Header channel={channel}></Header>
                <Content channel={channel}></Content>
                <Footer channel={channel}></Footer>
            </div>
        </main>
    );
}
