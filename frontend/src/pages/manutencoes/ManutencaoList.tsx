
import { useEffect, useState } from "react";
import { Crud } from "../../components/Crud";
import { Alert } from "../../components/Alert";
import { Select } from "../../components/Select";
import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";
import { locacaoService } from "../../service/locacaoService";
import { ManutencaoForm } from "./ManutencaoForm";

export const ManutencaoList = () => {

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [filtroVeiculo, setFiltroVeiculo] = useState("");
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
        <>
            <div className="container pt-3">
                <div className="row">
                    <div className="col-md-6">
                        <Select
                            label="Histórico por veículo"
                            name="filtroVeiculo"
                            value={filtroVeiculo}
                            options={[
                                {
                                    value: "todos",
                                    label: "Todos os veículos"
                                },
                                ...veiculos.map(v => ({
                                    value: v.id || "",
                                    label: `${v.placa} - ${v.cor}`
                                }))
                            ]}
                            onChange={setFiltroVeiculo}
                        />
                    </div>
                </div>
            </div>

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

                filtrar={m =>
                    !filtroVeiculo ||
                    filtroVeiculo === "todos" ||
                    m.veiculoId === filtroVeiculo
                }

                validar={async manutencao => {
                    if (manutencao.status === "EM_ANDAMENTO") {
                        const locacoes = await locacaoService.listar();

                        if (locacoes.some(l =>
                            l.veiculoId === manutencao.veiculoId &&
                            l.status === "ABERTA"
                        )) {
                            return "Não é possível iniciar uma manutenção em um veículo locado.";
                        }
                    }

                    return "";
                }}
            />
        </>
    );
};
