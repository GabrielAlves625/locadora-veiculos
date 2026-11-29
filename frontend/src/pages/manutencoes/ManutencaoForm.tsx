import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { manutencaoInicial, type Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";

interface ManutencaoFormProps {
    manutencao: Manutencao | null;
    veiculos: Veiculo[];
    onSave: (manutencao: Manutencao) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const ManutencaoForm = ({
    manutencao, veiculos, onSave, onCancel, salvando
}: ManutencaoFormProps) => {

    const [dados, setDados] = useState<Manutencao>(
        manutencao || manutencaoInicial
    );

    const [erro, setErro] = useState("");

    const salvar = () => {
        if (!dados.veiculoId || !dados.data ||
            !dados.descricao.trim()) {
            setErro("Preencha todos os campos obrigatórios.");
            return;
        }

        if (!Number.isFinite(dados.valor) || dados.valor < 0) {
            setErro("Informe um valor válido.");
            return;
        }

        setErro("");
        onSave(dados);
    };

    return (
        <Card title={dados.id ? "Editar manutenção" : "Nova manutenção"}>

            <Alert type="danger" message={erro} />

            <div className="row g-3">

                <div className="col-md-6">
                    <Select
                        label="Veículo"
                        name="veiculoId"
                        value={dados.veiculoId}
                        options={veiculos.map(v => ({
                            value: v.id || "",
                            label: `${v.placa} - ${v.cor}`
                        }))}
                        onChange={v => setDados({ ...dados, veiculoId: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Data"
                        name="data"
                        type="date"
                        value={dados.data}
                        onChange={v => setDados({ ...dados, data: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Valor (R$)"
                        name="valor"
                        type="number"
                        value={String(dados.valor)}
                        onChange={v => setDados({
                            ...dados, valor: Number(v)
                        })}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Status"
                        name="status"
                        value={dados.status}
                        options={[
                            { value: "EM_ANDAMENTO", label: "Em andamento" },
                            { value: "CONCLUIDA", label: "Concluída" }
                        ]}
                        onChange={v => {
                            if (v === "EM_ANDAMENTO" || v === "CONCLUIDA") {
                                setDados({ ...dados, status: v });
                            }
                        }}
                    />
                </div>

                <div className="col-12">
                    <TextArea
                        label="Descrição"
                        name="descricao"
                        value={dados.descricao}
                        rows={3}
                        onChange={v => setDados({
                            ...dados, descricao: v
                        })}
                    />
                </div>

            </div>

            <div className="d-flex gap-2 mt-3">
                <Button
                    label="Cancelar"
                    variant="secondary"
                    outline
                    fullWidth={false}
                    onClick={onCancel}
                    disabled={salvando}
                />

                <Button
                    label={salvando ? "Salvando..." : "Salvar"}
                    variant="success"
                    fullWidth={false}
                    onClick={salvar}
                    disabled={salvando}
                />
            </div>

        </Card>
    );
};