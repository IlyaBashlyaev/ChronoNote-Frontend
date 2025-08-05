export default function ErrorPage() {
    return (
        <div className="flex flex-center full-screen" style={{flexDirection: 'column', gap: '20px'}}>
            <h1>404 - Page Not Found</h1>
            <span>You could type the wrong URL or this webpage was removed by the developers.</span>
        </div>
    );
}
