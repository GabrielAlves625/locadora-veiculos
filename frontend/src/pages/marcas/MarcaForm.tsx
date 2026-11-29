import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Card } from "../../components/Card";
import { marcaInicial, type Marca } from "../../models/Marca";

interface MarcaFormProps {
    marca: Marca | null;
    onSave: (marca: Marca) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const MarcaForm = ({
    marca, onSave, onCancel, salvando
}: MarcaFormProps) => {

    const [dados, setDados] = useState<Marca>(
        marca || marcaInicial
    );

    const [erro, setErro] = useState("");

    const salvar = () => {
        if (!dados.nome.trim()) {
            setErro("Informe o nome da marca.");
            return;
        }

        setErro("");
        onSave({ ...dados, nome: dados.nome.trim() });
    };

    return (
        <Card title={dados.id ? "Editar marca" : "Nova marca"}>

            <Input
                label="Nome da marca"
                name="nome"
                type="text"
                placeholder="Ex.: Volkswagen"
                value={dados.nome}
                onChange={(value) =>
                    setDados({ ...dados, nome: value })
                }
                error={erro}
            />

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