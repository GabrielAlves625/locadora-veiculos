
import { Link } from "react-router-dom";

export const HomePages = () => {

    return (
        <div className="px-4 py-5 my-5 text-center">

            <i className="bi bi-car-front-fill display-1 text-primary mb-4 d-block"></i>

            <h1 className="display-5 fw-bold text-body-emphasis">
                Sistema de Locação de Veículos
            </h1>

            <div className="col-lg-8 mx-auto">

                <p className="lead mb-4">
                    Gerencie veículos, clientes, manutenções e locações.
                </p>

                <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">

                    <Link
                        to="/locacoes"
                        className="btn btn-primary btn-lg px-4"
                    >
                        <i className="bi bi-calendar-check me-2"></i>
                        Acessar locações
                    </Link>

                    <Link
                        to="/veiculos"
                        className="btn btn-outline-secondary btn-lg px-4"
                    >
                        <i className="bi bi-car-front me-2"></i>
                        Consultar veículos
                    </Link>

                </div>

            </div>

        </div>
    );
};
