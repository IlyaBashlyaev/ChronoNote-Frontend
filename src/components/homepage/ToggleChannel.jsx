import {Navigate} from "react-router-dom";

export default function ToggleChannel() {
    const channel_slug = new URL(window.location.href).hash.substring(1);

    return (
        <Navigate to={'/#' + channel_slug}></Navigate>
    );
}