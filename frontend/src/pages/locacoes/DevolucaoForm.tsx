import { useState } from "react";

import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";

import type { Locacao } from "../../models/Locacao";
import type { Vistoria } from "../../models/Vistoria";

import { calcularDiarias } from "../../services/locacaoUtils";

interface DevolucaoFormProps {
    locacao: Locacao;
    onSave: (vistoria: Vistoria) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const DevolucaoForm = ({
    locacao,
    onSave,
    onCancel,
    salvando
}: DevolucaoFormProps) => {

    const [data, setData] = useState("");
    const [km, setKm] = useState(String(locacao.kmRetirada));
    const [combustivel, setCombustivel] = useState("Cheio");
    const [observacoes, setObservacoes] = useState("");
    const [erro, setErro] = useState("");

    const diariasPrevistas = calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
    );

    const valorDiaria = diariasPrevistas > 0
        ? locacao.valorTotal / diariasPrevistas
        : 0;

    const diariasReais = calcularDiarias(
        locacao.dataRetirada,
        data
    );

    const valorTotal = diariasReais * valorDiaria;

    const salvar = () => {

        setErro("");

        if (!data || diariasReais <= 0) {
            setErro("Informe uma data de devolução válida.");
            return;
        }

        if (
            !km.trim() ||
            !Number.isFinite(Number(km)) ||
            Number(km) < locacao.kmRetirada
        ) {
            setErro(
                "O km de devolução não pode ser menor que o km de retirada."
            );
            return;
        }

        onSave({
            tipo: "DEVOLUCAO",
            data,
            km: Number(km),
            nivelCombustivel: combustivel,
            observacoes,
            locacaoId: locacao.id ?? ""
        });
    };

    return (
        <Card title="Vistoria de devolução">

            <Alert type="danger" message={erro} />

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Data de devolução"
                        name="dataDevolucao"
                        type="datetime-local"
                        value={data}
                        onChange={setData}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Quilometragem de devolução"
                        name="kmDevolucao"
                        type="number"
                        value={km}
                        onChange={setKm}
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
                        onChange={setCombustivel}
                    />
                </div>

                <div className="col-12">
                    <TextArea
                        label="Observações"
                        name="observacoes"
                        value={observacoes}
                        onChange={setObservacoes}
                    />
                </div>

            </div>

            <div className="alert alert-info mt-3">

                <p>Diárias utilizadas: {diariasReais}</p>

                <strong>
                    Valor final: {valorTotal.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL"
                    })}
                </strong>

            </div>

            <div className="d-flex gap-2">

                <Button
                    value="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={onCancel}
                />

                <Button
                    value={salvando ? "Salvando..." : "Confirmar devolução"}
                    variant="success"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={salvar}
                />

            </div>

        </Card>
    );
};