
import { useState } from "react";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";

import type { Pagamento } from "../../models/Pagamento";

interface PagamentoFormProps {
    locacaoId: string;
    onSave: (pagamento: Pagamento) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const PagamentoForm = ({
    locacaoId, onSave, onCancel, salvando
}: PagamentoFormProps) => {

    const [data, setData] = useState("");
    const [valor, setValor] = useState("");
    const [forma, setForma] = useState<Pagamento["forma"] | "">("PIX");
    const [status, setStatus] = useState<Pagamento["status"] | "">("PAGO");

    const [erros, setErros] = useState<Record<string, string>>({});

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        const dataPagamento = new Date(data);
        const valorPagamento = Math.round(Number(valor) * 100) / 100;

        if (!data ||
            !Number.isFinite(dataPagamento.getTime()) ||
            dataPagamento.getFullYear() < 1900) {
            novosErros.data = "Informe uma data de pagamento válida.";
        } else if (status === "PAGO" && dataPagamento > new Date()) {
            novosErros.data = "Um pagamento realizado não pode ter data futura.";
        }

        if (!valor.trim() ||
            !Number.isFinite(valorPagamento) ||
            valorPagamento <= 0) {
            novosErros.valor = "Informe um valor maior que zero.";
        }

        if (!forma) {
            novosErros.forma = "Selecione a forma de pagamento.";
        }

        if (!status) {
            novosErros.status = "Selecione o status do pagamento.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        if (!forma || !status) return;

        onSave({
            data,
            valor: valorPagamento,
            forma,
            status,
            locacaoId
        });
    };

    return (
        <Card title="Registrar pagamento">

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Data do pagamento"
                        name="dataPagamento"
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
                        label="Valor"
                        name="valor"
                        type="number"
                        value={valor}
                        onChange={value => {
                            setValor(value);
                            setErros({ ...erros, valor: "" });
                        }}
                        error={erros.valor}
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
                        onChange={value => {
                            setForma(value as Pagamento["forma"] | "");
                            setErros({ ...erros, forma: "" });
                        }}
                        error={erros.forma}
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
                        onChange={value => {
                            setStatus(value as Pagamento["status"] | "");
                            setErros({
                                ...erros,
                                status: "",
                                data: ""
                            });
                        }}
                        error={erros.status}
                    />
                </div>

            </div>

            <div className="d-flex gap-2 mt-3">

                <Button
                    label="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={onCancel}
                />

                <Button
                    label={salvando ? "Salvando..." : "Salvar pagamento"}
                    variant="success"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={salvar}
                />

            </div>

        </Card>
    );
};
