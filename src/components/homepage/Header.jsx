export default function Header({channel}) {
    return (
        <header className="flex">
            {channel && <>
                <div className="channel-emoji" style={{fontSize: '24px', minWidth: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#eee', borderRadius: '50%'}}>
                    {channel.emoji || '📁'}
                </div>
                <h2>{channel.name}</h2>
            </>}
        </header>
    );
}
