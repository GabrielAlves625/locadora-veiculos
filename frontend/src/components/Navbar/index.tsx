
import { NavLink } from "react-router-dom";

export const Nav = () => {

    const links = [
        { nome: "Início", rota: "/", icone: "bi-house-door" },
        { nome: "Marcas", rota: "/marcas", icone: "bi-tags" },
        { nome: "Categorias", rota: "/categorias", icone: "bi-grid" },
        { nome: "Modelos", rota: "/modelos", icone: "bi-list-ul" },
        { nome: "Veículos", rota: "/veiculos", icone: "bi-car-front" },
        { nome: "Clientes", rota: "/clientes", icone: "bi-people" },
        { nome: "Manutenções", rota: "/manutencoes", icone: "bi-tools" },
        { nome: "Locações", rota: "/locacoes", icone: "bi-calendar-check" },
    ];

    return (
        <nav className="d-flex flex-column p-3">

            <h6 className="text-secondary text-uppercase mb-3">
                Menu principal
            </h6>

            <ul className="nav nav-pills flex-column gap-1">
                {links.map((link) => (
                    <li className="nav-item" key={link.rota}>
                        <NavLink
                            to={link.rota}
                            end={link.rota === "/"}
                            className={({ isActive }) =>
                                `nav-link ${
                                    isActive ? "active" : "text-dark"
                                }`
                            }
                        >
                            <i className={`bi ${link.icone} me-2`}></i>
                            {link.nome}
                        </NavLink>
                    </li>
                ))}
            </ul>

        </nav>
    );
};
