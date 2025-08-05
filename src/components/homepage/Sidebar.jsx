import {useState} from "react";
import ToggleSidebar from "./ToggleSidebar.jsx";
import Button from "../Button.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";
import axiosClient from "../../axios-client.js";

export default function Sidebar() {
    const {user, setUser, setToken} = use_state_context(),
          [active, setActive] = useState(false),
          [width, setWidth] = useState(window.innerWidth),
          handleClick = () => setActive(!active);
    window.addEventListener('resize', () => setWidth(window.innerWidth));

    const sign_out = event => {
        event.preventDefault();

        axiosClient.post('/sign-out', {}, {withCredentials: false}).then(() => {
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
                        <section className="flex">
                            <img src="#" alt=""/>
                            <div className="channel-name">
                                <b>Ilya Bashlyaev</b><br/>
                                <span>Hello World!</span>
                            </div>
                            <div>9:41</div>
                        </section>
                    </article>
                </div>
                <div className="account flex">
                    <b>{user.name}</b>
                    <a onClick={sign_out}>Sign out</a>
                </div>
            </aside>
            {width <= 1200 && <ToggleSidebar type="xmark" margin_left="300px" onClick={handleClick}></ToggleSidebar>}
        </>}

        {!active && width <= 1200 && <ToggleSidebar type="bars" margin_left="0px" onClick={handleClick}></ToggleSidebar>}
    </>);
}
