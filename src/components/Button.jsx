export default function Button({text = '', fa_icon = '', bg_color = '', color = '', type = '', onClick = ''}) {
    return (
        <button className={text ? 'flex default flex-center text' : 'flex default'} style={
            bg_color ? {backgroundColor: `var(--${bg_color})`} :
            color ? {fill: `var(--${color})`} : {}
        } type={type && type} onClick={onClick && onClick}>
            {text && <span>{text}&nbsp;</span>}
            {fa_icon && <i className={"fa-solid fa-" + fa_icon}></i>}
        </button>
    );
}
