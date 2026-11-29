import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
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

    const [erro, setErro] = useState("");

    const salvar = () => {
        const placa = dados.placa.replace(/[\s-]/g, "").toUpperCase();
        const chassi = dados.chassi.trim().toUpperCase();

        if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placa)) {
            setErro("Informe uma placa válida.");
            return;
        }

        if (chassi.length !== 17) {
            setErro("O chassi deve possuir 17 caracteres.");
            return;
        }

        if (!dados.cor.trim() || !dados.modeloId) {
            setErro("Informe a cor e selecione o modelo.");
            return;
        }

        if (!Number.isInteger(dados.anoFabricacao) ||
            dados.anoFabricacao < 1900 ||
            dados.anoFabricacao > new Date().getFullYear() + 1 ||
            !Number.isFinite(dados.kmRodado) ||
            dados.kmRodado < 0) {
            setErro("Informe um ano e uma quilometragem válidos.");
            return;
        }

        setErro("");
        onSave({ ...dados, placa, chassi });
    };

    return (
        <Card title={dados.id ? "Editar veículo" : "Novo veículo"}>

            <Alert type="danger" message={erro} />

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Placa"
                        name="placa"
                        type="text"
                        placeholder="ABC1D23"
                        value={dados.placa}
                        onChange={v => setDados({ ...dados, placa: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Chassi"
                        name="chassi"
                        type="text"
                        value={dados.chassi}
                        onChange={v => setDados({ ...dados, chassi: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Ano de fabricação"
                        name="anoFabricacao"
                        type="number"
                        value={String(dados.anoFabricacao)}
                        onChange={v => setDados({
                            ...dados, anoFabricacao: Number(v)
                        })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Cor"
                        name="cor"
                        type="text"
                        value={dados.cor}
                        onChange={v => setDados({ ...dados, cor: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Quilometragem"
                        name="kmRodado"
                        type="number"
                        value={String(dados.kmRodado)}
                        onChange={v => setDados({
                            ...dados, kmRodado: Number(v)
                        })}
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
                        onChange={v => setDados({ ...dados, modeloId: v })}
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