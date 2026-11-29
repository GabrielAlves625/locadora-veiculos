import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Card } from "../../components/Card";

import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Categoria } from "../../models/Categoria";
import type { Locacao } from "../../models/Locacao";
import type { Vistoria } from "../../models/Vistoria";

import { locacaoInicial } from "../../models/Locacao";
import { calcularDiarias } from "../../services/locacaoUtils";

interface LocacaoFormProps {
    clientes: Cliente[];
    veiculos: Veiculo[];
    modelos: Modelo[];
    categorias: Categoria[];
    onSave: (locacao: Locacao, vistoria: Vistoria) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const LocacaoForm = ({
    clientes,
    veiculos,
    modelos,
    categorias,
    onSave,
    onCancel,
    salvando
}: LocacaoFormProps) => {

    const [locacao, setLocacao] = useState<Locacao>({
        ...locacaoInicial
    });

    const [combustivel, setCombustivel] = useState("Cheio");
    const [observacoes, setObservacoes] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    const veiculo = veiculos.find(
        v => v.id === locacao.veiculoId
    );

    const modelo = modelos.find(
        m => m.id === veiculo?.modeloId
    );

    const categoria = categorias.find(
        c => c.id === modelo?.categoriaId
    );

    const diaria = categoria?.valorLocacao ?? 0;

    const diarias = calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
    );

    const total = diaria * diarias;

    const salvar = () => {

        const novosErros: Record<string, string> = {};

        const cliente = clientes.find(
            c => c.id === locacao.clienteId
        );

        if (!cliente) {
            novosErros.clienteId = "Selecione um cliente.";
        } else if (
            !cliente.validadeCnh ||
            cliente.validadeCnh.slice(0, 10) <
            locacao.dataRetirada.slice(0, 10)
        ) {
            novosErros.clienteId = "O cliente possui CNH vencida.";
        }

        if (!veiculo) {
            novosErros.veiculoId = "Selecione um veículo.";
        }

        if (!locacao.dataRetirada) {
            novosErros.dataRetirada = "Informe a retirada.";
        }

        if (diarias <= 0) {
            novosErros.dataDevolucaoPrevista =
                "A devolução deve ser posterior à retirada.";
        }

        if (
            !Number.isFinite(locacao.kmRetirada) ||
            locacao.kmRetirada < (veiculo?.kmRodado ?? 0)
        ) {
            novosErros.kmRetirada =
                "Quilometragem inferior à registrada no veículo.";
        }

        if (diaria <= 0) {
            novosErros.veiculoId = "Veículo sem diária válida.";
        }

        setErrors(novosErros);

        if (Object.keys(novosErros).length > 0) {
            return;
        }

        const novaLocacao: Locacao = {
            ...locacao,
            valorTotal: total,
            status: "ABERTA"
        };

        const vistoria: Vistoria = {
            tipo: "RETIRADA",
            data: locacao.dataRetirada,
            km: locacao.kmRetirada,
            nivelCombustivel: combustivel,
            observacoes,
            locacaoId: ""
        };

        onSave(novaLocacao, vistoria);
    };

    return (
        <Card title="Nova locação">

            <div className="row g-3">

                <div className="col-md-6">
                    <Select
                        label="Cliente"
                        name="clienteId"
                        value={locacao.clienteId}
                        options={clientes.map(c => ({
                            value: c.id ?? "",
                            label: c.nome
                        }))}
                        onChange={value => setLocacao({
                            ...locacao,
                            clienteId: value
                        })}
                        error={errors.clienteId}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Veículo disponível"
                        name="veiculoId"
                        value={locacao.veiculoId}
                        options={veiculos.map(v => ({
                            value: v.id ?? "",
                            label: `${v.placa} - ${
                                modelos.find(m => m.id === v.modeloId)?.nome
                                ?? v.cor
                            }`
                        }))}
                        onChange={value => setLocacao({
                            ...locacao,
                            veiculoId: value,
                            kmRetirada: veiculos.find(
                                v => v.id === value
                            )?.kmRodado ?? 0
                        })}
                        error={errors.veiculoId}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Data e hora da retirada"
                        id="dataRetirada"
                        type="datetime-local"
                        value={locacao.dataRetirada}
                        onChange={value => setLocacao({
                            ...locacao,
                            dataRetirada: value
                        })}
                        error={errors.dataRetirada}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Previsão de devolução"
                        id="dataDevolucaoPrevista"
                        type="datetime-local"
                        value={locacao.dataDevolucaoPrevista}
                        onChange={value => setLocacao({
                            ...locacao,
                            dataDevolucaoPrevista: value
                        })}
                        error={errors.dataDevolucaoPrevista}
                    />
                </div>

            </div>

            <div className="alert alert-info mt-4">

                <div className="row">

                    <div className="col-md-4">
                        <strong>Valor da diária</strong>
                        <p>R$ {diaria.toFixed(2)}</p>
                    </div>

                    <div className="col-md-4">
                        <strong>Quantidade de diárias</strong>
                        <p>{diarias}</p>
                    </div>

                    <div className="col-md-4">
                        <strong>Total estimado</strong>
                        <h4>
                            {total.toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL"
                            })}
                        </h4>
                    </div>

                </div>

            </div>

            <hr />

            <h5>Vistoria de retirada</h5>

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Quilometragem de retirada"
                        id="kmRetirada"
                        type="number"
                        value={String(locacao.kmRetirada)}
                        onChange={value => setLocacao({
                            ...locacao,
                            kmRetirada: Number(value)
                        })}
                        error={errors.kmRetirada}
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
                        label="Observações sobre o veículo"
                        name="observacoes"
                        value={observacoes}
                        onChange={setObservacoes}
                        rows={3}
                    />
                </div>

            </div>

            <div className="d-flex gap-2 mt-4">

                <Button
                    value="Cancelar"
                    variant="secondary"
                    outline
                    fullWidth={false}
                    disabled={salvando}
                    onClick={onCancel}
                />

                <Button
                    value={salvando ? "Salvando..." : "Confirmar locação"}
                    variant="success"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={salvar}
                />

            </div>

        </Card>
    );
};