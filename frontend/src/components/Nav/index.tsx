import { NavLink } from "react-router-dom";

export const Nav = () => {

const links = [
    { nome: "Início", rota: "/" },
    { nome: "Marcas", rota: "/marcas" },
    { nome: "Categorias", rota: "/categorias" },
    { nome: "Modelos", rota: "/modelos" },
    { nome: "Veículos", rota: "/veiculos" },
    { nome: "Clientes", rota: "/clientes" },
    { nome: "Manutenções", rota: "/manutencoes" },
    { nome: "Locações", rota: "/locacoes" },
    { nome: "Sobre", rota: "/sobre" }
];
    return (
        <nav className="navbar bg-dark mb-4 shadow-sm" data-bs-theme="dark">
            <div className="container-fluid gap-3">

                <NavLink className="navbar-brand fw-bold" to="/">
                    <i className="bi bi-car-front-fill me-2"></i>
                    Locadora de Veículos
                </NavLink>

                <ul className="nav flex-wrap">
                    {links.map((link) => (
                        <li className="nav-item" key={link.rota}>
                            <NavLink
                                to={link.rota}
                                end
                                className={({ isActive }) =>
                                    `nav-link text-white rounded ${
                                        isActive ? "bg-primary" : ""
                                    }`
                                }
                            >
                                {link.nome}
                            </NavLink>
                        </li>
                    ))}
                </ul>

            </div>
        </nav>
    );
};