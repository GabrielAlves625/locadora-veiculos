
import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Card } from "../../components/Card";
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

    const [erros, setErros] = useState<Record<string, string>>({});

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        const veiculo = veiculos.find(
            v => v.id === dados.veiculoId
        );

        const descricao = dados.descricao.trim();
        const anoData = Number(dados.data.split("-")[0]);

        if (!veiculo) {
            novosErros.veiculoId = "Selecione um veículo.";
        }

        if (!dados.data ||
            !Number.isFinite(Date.parse(dados.data)) ||
            anoData < 1900 ||
            anoData > new Date().getFullYear()) {
            novosErros.data = "Informe uma data válida.";
        } else if (veiculo && anoData < veiculo.anoFabricacao) {
            novosErros.data = "A data não pode ser anterior ao ano de fabricação do veículo.";
        } else if (new Date(dados.data + "T00:00:00") > new Date()) {
            novosErros.data = "A data não pode ser futura.";
        }

        if (!Number.isFinite(dados.valor) ||
            dados.valor < 0) {
            novosErros.valor = "Informe um valor maior ou igual a zero.";
        }

        if (!descricao) {
            novosErros.descricao = "Informe a descrição da manutenção.";
        } else if (!/\p{L}/u.test(descricao)) {
            novosErros.descricao = "A descrição deve possuir pelo menos uma letra.";
        }

        if (dados.status !== "EM_ANDAMENTO" &&
            dados.status !== "CONCLUIDA") {
            novosErros.status = "Selecione um status.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave({
            ...dados,
            descricao,
            valor: Math.round(dados.valor * 100) / 100
        });
    };

    return (
        <Card title={dados.id ? "Editar manutenção" : "Nova manutenção"}>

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
                        onChange={v => {
                            setDados({ ...dados, veiculoId: v });
                            setErros({ ...erros, veiculoId: "", data: "" });
                        }}
                        error={erros.veiculoId}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Data"
                        name="data"
                        type="date"
                        value={dados.data}
                        onChange={v => {
                            setDados({ ...dados, data: v });
                            setErros({ ...erros, data: "" });
                        }}
                        error={erros.data}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Valor (R$)"
                        name="valor"
                        type="number"
                        value={Number.isNaN(dados.valor)
                            ? ""
                            : String(dados.valor)}
                        onChange={v => {
                            setDados({
                                ...dados,
                                valor: v === "" ? NaN : Number(v)
                            });
                            setErros({ ...erros, valor: "" });
                        }}
                        error={erros.valor}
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
                                setErros({ ...erros, status: "" });
                            }
                        }}
                        error={erros.status}
                    />
                </div>

        <div className="col-12">
              <TextArea
             label="Descrição"
              name="descricao"
              value={dados.descricao}
              rows={3}
             onChange={v => {
            setDados({ ...dados, descricao: v });
            setErros({ ...erros, descricao: "" });
             }}
             error={erros.descricao}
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
