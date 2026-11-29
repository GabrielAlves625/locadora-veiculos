
import { useState } from "react";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";

import type { Locacao } from "../../models/Locacao";
import type { Vistoria } from "../../models/Vistoria";
import { calcularDiarias } from "../../service/locacaoUtils";

interface DevolucaoFormProps {
    locacao: Locacao;
    onSave: (vistoria: Vistoria) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const DevolucaoForm = ({
    locacao, onSave, onCancel, salvando
}: DevolucaoFormProps) => {

    const [data, setData] = useState("");
    const [km, setKm] = useState(String(locacao.kmRetirada));
    const [combustivel, setCombustivel] = useState("Cheio");
    const [observacoes, setObservacoes] = useState("");
    const [erros, setErros] = useState<Record<string, string>>({});

    const previstas = calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
    );

    const reais = calcularDiarias(locacao.dataRetirada, data);

    const diaria = previstas > 0
        ? locacao.valorTotal / previstas
        : 0;

    const total = Math.round(reais * diaria * 100) / 100;

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        const devolucao = new Date(data);
        const retirada = new Date(locacao.dataRetirada);
        const quilometragem = Number(km);

        if (!data || !Number.isFinite(devolucao.getTime())) {
            novosErros.data = "Informe uma data de devolução válida.";
        } else if (!Number.isFinite(retirada.getTime()) ||
            devolucao <= retirada) {
            novosErros.data =
                "A devolução deve ser posterior à retirada.";
        } else if (devolucao > new Date()) {
            novosErros.data =
                "A devolução não pode ocorrer em uma data ou horário futuro.";
        }

        if (!km.trim() ||
            !Number.isSafeInteger(quilometragem) ||
            quilometragem < 0) {
            novosErros.km =
                "Informe uma quilometragem inteira e válida.";
        } else if (quilometragem < locacao.kmRetirada) {
            novosErros.km =
                "O km de devolução não pode ser menor que o km de retirada.";
        }

        if (!combustivel) {
            novosErros.combustivel =
                "Selecione o nível de combustível.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave({
            tipo: "DEVOLUCAO",
            data,
            km: quilometragem,
            nivelCombustivel: combustivel,
            observacoes: observacoes.trim(),
            locacaoId: locacao.id ?? ""
        });
    };

    return (
        <Card title="Vistoria de devolução">

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Data de devolução"
                        name="dataDevolucao"
                        type="datetime-local"
                        value={data}
                        onChange={value => {
                            setData(value);
                            setErros({ ...erros, data: "" });
                        }}
                        error={erros.data}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Quilometragem de devolução"
                        name="kmDevolucao"
                        type="number"
                        value={km}
                        onChange={value => {
                            setKm(value);
                            setErros({ ...erros, km: "" });
                        }}
                        error={erros.km}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Nível de combustível"
                        name="combustivel"
                        value={combustivel}
                        options={[
                            { value: "Cheio", label: "Cheio" },
                            { value: "3/4", label: "3/4" },
                            { value: "1/2", label: "1/2" },
                            { value: "1/4", label: "1/4" },
                            { value: "Reserva", label: "Reserva" }
                        ]}
                        onChange={value => {
                            setCombustivel(value);
                            setErros({
                                ...erros,
                                combustivel: ""
                            });
                        }}
                        error={erros.combustivel}
                    />
                </div>

                <div className="col-12">
                    <TextArea
                        label="Observações"
                        name="observacoes"
                        value={observacoes}
                        onChange={setObservacoes}
                        rows={3}
                    />
                </div>

            </div>

            <div className="alert alert-info mt-3">

                <p>Diárias utilizadas: {reais}</p>

                <strong>
                    Valor final: {total.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL"
                    })}
                </strong>

            </div>

            <div className="d-flex gap-2">

                <Button
                    label="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={onCancel}
                />

                <Button
                    label={salvando
                        ? "Salvando..."
                        : "Confirmar devolução"}
                    variant="success"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={salvar}
                />

            </div>

        </Card>
    );
};
