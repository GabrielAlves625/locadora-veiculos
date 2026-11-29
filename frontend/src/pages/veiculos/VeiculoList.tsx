
import { useEffect, useState } from "react";
import { Crud } from "../../components/Crud";
import { Alert } from "../../components/Alert";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Locacao } from "../../models/Locacao";
import type { Manutencao } from "../../models/Manutencao";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { locacaoService } from "../../service/locacaoService";
import { manutencaoService } from "../../service/manutencaoService";
import { VeiculoForm } from "./VeiculoForm";

export const VeiculoList = () => {

    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [locacoes, setLocacoes] = useState<Locacao[]>([]);
    const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        const carregar = async () => {
            try {
                const [m, l, mt] = await Promise.all([
                    modeloService.listar(),
                    locacaoService.listar(),
                    manutencaoService.listar()
                ]);

                setModelos(m);
                setLocacoes(l);
                setManutencoes(mt);

            } catch {
                setErro("Não foi possível consultar os dados dos veículos.");
            } finally {
                setCarregando(false);
            }
        };

        void carregar();
    }, []);

    const disponibilidade = (veiculo: Veiculo) => {

        if (locacoes.some(l =>
            l.veiculoId === veiculo.id && l.status === "ABERTA"
        )) {
            return <span className="badge bg-danger">Locado</span>;
        }

        if (manutencoes.some(m =>
            m.veiculoId === veiculo.id &&
            m.status === "EM_ANDAMENTO"
        )) {
            return <span className="badge bg-warning text-dark">
                Manutenção
            </span>;
        }

        return <span className="badge bg-success">Disponível</span>;
    };

    if (carregando) {
        return <div className="container">Carregando veículos...</div>;
    }

    if (erro) {
        return (
            <div className="container">
                <Alert type="danger" message={erro} />
            </div>
        );
    }

    return (
        <Crud<Veiculo>
            titulo="Veículos"
            service={veiculoService}

            columns={[
                { label: "Placa", render: v => v.placa },
                {
                    label: "Modelo",
                    render: v => modelos.find(
                        m => m.id === v.modeloId
                    )?.nome || "Não encontrado"
                },
                { label: "Ano", render: v => v.anoFabricacao },
                { label: "Cor", render: v => v.cor },
                {
                    label: "Quilometragem",
                    render: v => `${v.kmRodado.toLocaleString("pt-BR")} km`
                },
                {
                    label: "Disponibilidade",
                    render: disponibilidade
                }
            ]}

            formulario={(item, salvar, cancelar, salvando) => (
                <VeiculoForm
                    key={item?.id || "novo"}
                    veiculo={item}
                    modelos={modelos}
                    onSave={salvar}
                    onCancel={cancelar}
                    salvando={salvando}
                />
            )}

            validar={(veiculo, registros) => {
                const outros = registros.filter(
                    v => v.id !== veiculo.id
                );

                if (outros.some(v =>
                    v.placa.replace(/[\s-]/g, "").toUpperCase() ===
                    veiculo.placa
                )) {
                    return "Esta placa já está cadastrada.";
                }

                if (outros.some(v =>
                    v.chassi.trim().toUpperCase() === veiculo.chassi
                )) {
                    return "Este chassi já está cadastrado.";
                }

                return "";
            }}

            verificarExclusao={async veiculo => {
                const [l, m] = await Promise.all([
                    locacaoService.listar(),
                    manutencaoService.listar()
                ]);

                if (l.some(item => item.veiculoId === veiculo.id) ||
                    m.some(item => item.veiculoId === veiculo.id)) {
                    return "Este veículo possui locações ou manutenções vinculadas.";
                }

                return "";
            }}
        />
    );
};
