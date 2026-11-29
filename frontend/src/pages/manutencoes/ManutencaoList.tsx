import { useEffect, useState } from "react";
import { Crud } from "../../components/Crud";
import { Alert } from "../../components/Alert";
import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import { manutencaoService } from "../../services/manutencaoService";
import { veiculoService } from "../../services/veiculoService";
import { ManutencaoForm } from "./ManutencaoForm";

export const ManutencaoList = () => {

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        const carregar = async () => {
            try {
                setVeiculos(await veiculoService.listar());
            } catch {
                setErro("Não foi possível carregar os veículos.");
            } finally {
                setCarregando(false);
            }
        };

        void carregar();
    }, []);

    if (carregando) {
        return <div className="container">Carregando...</div>;
    }

    if (erro) {
        return (
            <div className="container">
                <Alert type="danger" message={erro} />
            </div>
        );
    }

    return (
        <Crud<Manutencao>
            titulo="Manutenções"
            service={manutencaoService}

            columns={[
                {
                    label: "Veículo",
                    render: m => veiculos.find(
                        v => v.id === m.veiculoId
                    )?.placa || "Não encontrado"
                },
                {
                    label: "Data",
                    render: m => m.data.split("-").reverse().join("/")
                },
                {
                    label: "Descrição",
                    render: m => m.descricao
                },
                {
                    label: "Valor",
                    render: m => m.valor.toLocaleString(
                        "pt-BR",
                        { style: "currency", currency: "BRL" }
                    )
                },
                {
                    label: "Status",
                    render: m => (
                        <span className={
                            m.status === "CONCLUIDA"
                                ? "badge bg-success"
                                : "badge bg-warning text-dark"
                        }>
                            {m.status === "CONCLUIDA"
                                ? "Concluída"
                                : "Em andamento"}
                        </span>
                    )
                }
            ]}

            formulario={(item, salvar, cancelar, salvando) => (
                <ManutencaoForm
                    key={item?.id || "nova"}
                    manutencao={item}
                    veiculos={veiculos}
                    onSave={salvar}
                    onCancel={cancelar}
                    salvando={salvando}
                />
            )}
        />
    );
};