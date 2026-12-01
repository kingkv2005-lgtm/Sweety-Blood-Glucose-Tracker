import Navbar from "./Navbar.jsx";

export default function AppLayout({ children }) {

    return (
        <div className="app-layout">

            <Navbar />

            <main className="main-content">
                {children}
            </main>

        </div>
    );
}