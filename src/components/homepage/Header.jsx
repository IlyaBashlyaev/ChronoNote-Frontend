export default function Header(data = []) {
    return (
        <header className="flex">
            {data && <> {data.channel && <>
                <img src="#" alt=""/>
                <h2>{data.channel.name}</h2>
            </>} </>}
        </header>
    );
}
