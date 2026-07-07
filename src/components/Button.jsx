export default function Button(
    {text = '', fa_icon = '', bg_color = '', color = '', type = '', display = '', onClick = ''}
) {
    return (
        <button className={text ? 'flex default flex-center text' : 'flex default'} style={{
            backgroundColor: bg_color ? `var(--${bg_color})` : '',
            fill: color ? `var(--${color})` : '',
            display: display ? display : ''
        }} type={type && type} onClick={onClick && onClick}>
            {text && <span>{text}&nbsp;</span>}
            {fa_icon && <i className={"fa-solid fa-" + fa_icon}></i>}
        </button>
    );
}
