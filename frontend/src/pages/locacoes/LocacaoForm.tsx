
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
import type { Vistoria } from "../../models/Vistoria";
import { locacaoInicial, type Locacao } from "../../models/Locacao";
import { calcularDiarias } from "../../service/locacaoUtils";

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
    clientes, veiculos, modelos, categorias,
    onSave, onCancel, salvando
}: LocacaoFormProps) => {

    const [locacao, setLocacao] = useState<Locacao>({ ...locacaoInicial });
    const [combustivel, setCombustivel] = useState("Cheio");
    const [observacoes, setObservacoes] = useState("");
    const [erros, setErros] = useState<Record<string, string>>({});

    const veiculo = veiculos.find(v => v.id === locacao.veiculoId);
    const modelo = modelos.find(m => m.id === veiculo?.modeloId);
    const categoria = categorias.find(c => c.id === modelo?.categoriaId);

    const diaria = categoria?.valorLocacao ?? 0;

    const diarias = calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
    );

    const total = Math.round(diaria * diarias * 100) / 100;

    const selecionarVeiculo = (id: string) => {
        const v = veiculos.find(v => v.id === id);

        setLocacao({
            ...locacao,
            veiculoId: id,
            kmRetirada: v?.kmRodado ?? 0
        });

        setErros({
            ...erros,
            veiculoId: "",
            kmRetirada: ""
        });
    };

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        const cliente = clientes.find(
            c => c.id === locacao.clienteId
        );

        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        const dia = String(hoje.getDate()).padStart(2, "0");

        const dataHoje = `${ano}-${mes}-${dia}`;

        const retirada = new Date(locacao.dataRetirada);
        const devolucao = new Date(locacao.dataDevolucaoPrevista);

        if (!cliente) {
            novosErros.clienteId = "Selecione um cliente.";
        } else if (!cliente.validadeCnh ||
            !Number.isFinite(Date.parse(cliente.validadeCnh)) ||
            cliente.validadeCnh.slice(0, 10) < dataHoje ||
            cliente.validadeCnh.slice(0, 10) <
                locacao.dataRetirada.slice(0, 10)) {
            novosErros.clienteId = "O cliente possui CNH vencida ou inválida.";
        }

        if (!veiculo) {
            novosErros.veiculoId = "Selecione um veículo.";
        } else if (!Number.isFinite(diaria) || diaria <= 0) {
            novosErros.veiculoId = "Veículo sem diária válida.";
        }

        if (!locacao.dataRetirada ||
            !Number.isFinite(retirada.getTime())) {
            novosErros.dataRetirada = "Informe uma data de retirada válida.";
        } else if (locacao.dataRetirada.slice(0, 10) < dataHoje) {
            novosErros.dataRetirada = "A retirada não pode ser anterior à data atual.";
        }

        if (!locacao.dataDevolucaoPrevista ||
            !Number.isFinite(devolucao.getTime())) {
            novosErros.dataDevolucaoPrevista =
                "Informe uma data de devolução válida.";
        } else if (Number.isFinite(retirada.getTime()) &&
            devolucao <= retirada) {
            novosErros.dataDevolucaoPrevista =
                "A devolução deve ser posterior à retirada.";
        }

        if (!Number.isSafeInteger(locacao.kmRetirada) ||
            locacao.kmRetirada < 0 ||
            locacao.kmRetirada < (veiculo?.kmRodado ?? 0)) {
            novosErros.kmRetirada =
                "Informe uma quilometragem inteira e igual ou superior à atual do veículo.";
        }

        if (!combustivel) {
            novosErros.combustivel = "Selecione o nível de combustível.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave(
            {
                ...locacao,
                valorTotal: total,
                status: "ABERTA"
            },
            {
                tipo: "RETIRADA",
                data: locacao.dataRetirada,
                km: locacao.kmRetirada,
                nivelCombustivel: combustivel,
                observacoes: observacoes.trim(),
                locacaoId: ""
            }
        );
    };

    const moeda = (valor: number) =>
        valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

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
                        onChange={value => {
                            setLocacao({
                                ...locacao, clienteId: value
                            });
                            setErros({ ...erros, clienteId: "" });
                        }}
                        error={erros.clienteId}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Veículo disponível"
                        name="veiculoId"
                        value={locacao.veiculoId}
                        options={veiculos.map(v => ({
                            value: v.id ?? "",
                            label: `${v.placa} - ${modelos.find(m =>
                                m.id === v.modeloId)?.nome ?? v.cor}`
                        }))}
                        onChange={selecionarVeiculo}
                        error={erros.veiculoId}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Data e hora da retirada"
                        name="dataRetirada"
                        type="datetime-local"
                        value={locacao.dataRetirada}
                        onChange={value => {
                            setLocacao({
                                ...locacao, dataRetirada: value
                            });
                            setErros({
                                ...erros,
                                dataRetirada: "",
                                dataDevolucaoPrevista: "",
                                clienteId: ""
                            });
                        }}
                        error={erros.dataRetirada}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Previsão de devolução"
                        name="dataDevolucaoPrevista"
                        type="datetime-local"
                        value={locacao.dataDevolucaoPrevista}
                        onChange={value => {
                            setLocacao({
                                ...locacao,
                                dataDevolucaoPrevista: value
                            });
                            setErros({
                                ...erros,
                                dataDevolucaoPrevista: ""
                            });
                        }}
                        error={erros.dataDevolucaoPrevista}
                    />
                </div>

            </div>

            <div className="alert alert-info mt-4">
                <div className="row">

                    <div className="col-md-4">
                        <strong>Valor da diária</strong>
                        <p>{moeda(diaria)}</p>
                    </div>

                    <div className="col-md-4">
                        <strong>Quantidade de diárias</strong>
                        <p>{diarias}</p>
                    </div>

                    <div className="col-md-4">
                        <strong>Total estimado</strong>
                        <h4>{moeda(total)}</h4>
                    </div>

                </div>
            </div>

            <hr />

            <h5>Vistoria de retirada</h5>

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Quilometragem de retirada"
                        name="kmRetirada"
                        type="number"
                        value={Number.isNaN(locacao.kmRetirada)
                            ? ""
                            : String(locacao.kmRetirada)}
                        onChange={value => {
                            setLocacao({
                                ...locacao,
                                kmRetirada: value === ""
                                    ? NaN : Number(value)
                            });
                            setErros({ ...erros, kmRetirada: "" });
                        }}
                        error={erros.kmRetirada}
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
                            setErros({ ...erros, combustivel: "" });
                        }}
                        error={erros.combustivel}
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
                    label="Cancelar"
                    variant="secondary"
                    outline
                    fullWidth={false}
                    disabled={salvando}
                    onClick={onCancel}
                />

                <Button
                    label={salvando ? "Salvando..." : "Confirmar locação"}
                    variant="success"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={salvar}
                />

            </div>

        </Card>
    );
};
