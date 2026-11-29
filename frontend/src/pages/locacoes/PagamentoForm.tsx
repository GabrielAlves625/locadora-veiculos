import { useState } from "react";

import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";

import type { Pagamento } from "../../models/Pagamento";

interface PagamentoFormProps {
    locacaoId: string;
    onSave: (pagamento: Pagamento) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const PagamentoForm = ({
    locacaoId,
    onSave,
    onCancel,
    salvando
}: PagamentoFormProps) => {

    const [data, setData] = useState("");
    const [valor, setValor] = useState("");
    const [forma, setForma] =
        useState<Pagamento["forma"]>("PIX");

    const [status, setStatus] =
        useState<Pagamento["status"]>("PAGO");

    const [erro, setErro] = useState("");

    const salvar = () => {

        setErro("");

        if (!data) {
            setErro("Informe a data do pagamento.");
            return;
        }

        if (!Number.isFinite(Number(valor)) || Number(valor) <= 0) {
            setErro("Informe um valor válido.");
            return;
        }

        onSave({
            data,
            valor: Number(valor),
            forma,
            status,
            locacaoId
        });
    };

    return (
        <Card title="Registrar pagamento">

            <Alert type="danger" message={erro} />

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Data do pagamento"
                        name="dataPagamento"
                        type="datetime-local"
                        value={data}
                        onChange={setData}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Valor"
                        name="valor"
                        type="number"
                        value={valor}
                        onChange={setValor}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Forma de pagamento"
                        name="forma"
                        value={forma}
                        options={[
                            { value: "PIX", label: "Pix" },
                            { value: "DINHEIRO", label: "Dinheiro" },
                            { value: "CREDITO", label: "Crédito" },
                            { value: "DEBITO", label: "Débito" }
                        ]}
                        onChange={v =>
                            setForma(v as Pagamento["forma"])
                        }
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Status"
                        name="status"
                        value={status}
                        options={[
                            { value: "PAGO", label: "Pago" },
                            { value: "PENDENTE", label: "Pendente" },
                            { value: "CANCELADO", label: "Cancelado" }
                        ]}
                        onChange={v =>
                            setStatus(v as Pagamento["status"])
                        }
                    />
                </div>

            </div>

            <div className="d-flex gap-2 mt-3">

                <Button
                    value="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={onCancel}
                />

                <Button
                    value="Salvar pagamento"
                    variant="success"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={salvar}
                />

            </div>

        </Card>
    );
};