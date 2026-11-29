
import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Card } from "../../components/Card";
import { veiculoInicial, type Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";

interface VeiculoFormProps {
    veiculo: Veiculo | null;
    modelos: Modelo[];
    onSave: (veiculo: Veiculo) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const VeiculoForm = ({
    veiculo, modelos, onSave, onCancel, salvando
}: VeiculoFormProps) => {

    const [dados, setDados] = useState<Veiculo>(
        veiculo || veiculoInicial
    );

    const [erros, setErros] = useState<Record<string, string>>({});

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        const placa = dados.placa.replace(/[\s-]/g, "").toUpperCase();
        const chassi = dados.chassi.trim().toUpperCase();
        const cor = dados.cor.trim();

     if (!/^[A-Z0-9]{7}$/.test(placa) ||
        !/[A-Z]/.test(placa) ||
             !/[0-9]/.test(placa)) {
              novosErros.placa = "A placa deve possuir 7 caracteres, com pelo menos uma letra e um número.";
       }

        if (chassi.length !== 17) {
            novosErros.chassi = "O chassi deve possuir 17 caracteres.";
        } else if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(chassi)) {
            novosErros.chassi = "O chassi possui caracteres inválidos.";
        } else if (/^(.)\1{16}$/.test(chassi)) {
            novosErros.chassi = "Informe um chassi válido.";
        }

        if (!Number.isInteger(dados.anoFabricacao) ||
            dados.anoFabricacao < 1900 ||
            dados.anoFabricacao > new Date().getFullYear() + 1) {
            novosErros.anoFabricacao = "Informe um ano de fabricação válido.";
        }

        if (!cor) {
            novosErros.cor = "Informe a cor do veículo.";
        } else if (!/^[\p{L}\s-]+$/u.test(cor) || !/\p{L}/u.test(cor)) {
            novosErros.cor = "A cor deve possuir somente letras, espaços ou hífens.";
        }

        if (!Number.isSafeInteger(dados.kmRodado) ||
            dados.kmRodado < 0) {
            novosErros.kmRodado = "Informe uma quilometragem inteira e não negativa.";
        }

        if (!dados.modeloId) {
            novosErros.modeloId = "Selecione um modelo.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave({ ...dados, placa, chassi, cor });
    };

    return (
        <Card title={dados.id ? "Editar veículo" : "Novo veículo"}>

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Placa"
                        name="placa"
                        type="text"
                        placeholder="ABC1D23"
                        value={dados.placa}
                        onChange={v => {
                            setDados({ ...dados, placa: v.toUpperCase() });
                            setErros({ ...erros, placa: "" });
                        }}
                        error={erros.placa}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Chassi"
                        name="chassi"
                        type="text"
                        value={dados.chassi}
                        onChange={v => {
                            setDados({ ...dados, chassi: v.toUpperCase() });
                            setErros({ ...erros, chassi: "" });
                        }}
                        error={erros.chassi}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Ano de fabricação"
                        name="anoFabricacao"
                        type="number"
                        value={Number.isNaN(dados.anoFabricacao)
                            ? ""
                            : String(dados.anoFabricacao)}
                        onChange={v => {
                            setDados({
                                ...dados,
                                anoFabricacao: v === "" ? NaN : Number(v)
                            });
                            setErros({ ...erros, anoFabricacao: "" });
                        }}
                        error={erros.anoFabricacao}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Cor"
                        name="cor"
                        type="text"
                        value={dados.cor}
                        onChange={v => {
                            setDados({ ...dados, cor: v });
                            setErros({ ...erros, cor: "" });
                        }}
                        error={erros.cor}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Quilometragem"
                        name="kmRodado"
                        type="number"
                        value={Number.isNaN(dados.kmRodado)
                            ? ""
                            : String(dados.kmRodado)}
                        onChange={v => {
                            setDados({
                                ...dados,
                                kmRodado: v === "" ? NaN : Number(v)
                            });
                            setErros({ ...erros, kmRodado: "" });
                        }}
                        error={erros.kmRodado}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Modelo"
                        name="modeloId"
                        value={dados.modeloId}
                        options={modelos.map(m => ({
                            value: m.id || "",
                            label: `${m.nome} - ${m.ano}`
                        }))}
                        onChange={v => {
                            setDados({ ...dados, modeloId: v });
                            setErros({ ...erros, modeloId: "" });
                        }}
                        error={erros.modeloId}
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
