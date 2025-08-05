export default function ToggleSidebar({type, margin_left, onClick}) {
    return (
        <>
            <button className="toggle-sidebar flex flex-center" onClick={() => onClick()} style={{'margin-left': margin_left}}>
                <i className={"fa-solid fa-" + type}></i>
            </button>
        </>
    );
}
