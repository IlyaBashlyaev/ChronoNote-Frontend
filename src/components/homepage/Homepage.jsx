import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";
import Content from "./Content.jsx";
import Footer from "./Footer.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";
import {Navigate} from "react-router-dom";

export default function Homepage() {
    const {token} = use_state_context();
    if (!token) return <Navigate to="/sign-in"/>;

    return (
        <main className="flex">
            <Sidebar></Sidebar>
            <div className="flex">
                <Header></Header>
                <Content></Content>
                <Footer></Footer>
            </div>
        </main>
    );
}
