export default function Button({text = '', fa_icon = '', bg_color = '', color = ''}) {


    return (
        <button className={text ? 'flex flex-center default text' : 'flex default'} style={
            bg_color && {backgroundColor: `var(--${bg_color})`} ||
            color && {fill: `var(--${color})`}
        }>
            {text && <span>{text}&nbsp;</span>}
            {fa_icon && <i className={"fa-solid fa-" + fa_icon}></i>}
        </button>
    );
}
