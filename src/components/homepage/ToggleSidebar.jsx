export default function ToggleSidebar({type, margin_left, onClick}) {
    return (
        <>
            <button className="toggle-sidebar flex flex-center" onClick={() => onClick()} style={{'marginLeft': margin_left}}>
                <i className={"fa-solid fa-" + type}></i>
            </button>
        </>
    );
}
