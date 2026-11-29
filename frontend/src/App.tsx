
import { Nav } from "./components/Navbar";
import { AppRouter } from "./routers/app.routers";
import "./App.css";

function App() {

    return (
        <>
            <header className="navbar bg-dark shadow-sm" data-bs-theme="dark">
                <div className="container-fluid">
                    <span className="navbar-brand fw-bold">
                        <i className="bi bi-car-front-fill me-2"></i>
                        Locadora de Veículos
                    </span>
                </div>
            </header>

            <div className="container-fluid">
                <div className="row layout-principal">

                    <aside className="col-md-3 col-lg-2 bg-body-tertiary border-end menu-lateral px-0">
                        <Nav />
                    </aside>

                    <main className="col-md-9 col-lg-10 px-md-4 py-3">
                        <AppRouter />
                    </main>

                </div>
            </div>
        </>
    );
}

export default App;
