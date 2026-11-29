import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Card } from "../../components/Card";
import { categoriaInicial, type Categoria } from "../../models/Categoria";

interface CategoriaFormProps {
    categoria: Categoria | null;
    onSave: (categoria: Categoria) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const CategoriaForm = ({
    categoria, onSave, onCancel, salvando
}: CategoriaFormProps) => {

    const [dados, setDados] = useState<Categoria>(
        categoria || categoriaInicial
    );

    const [erros, setErros] = useState<Record<string, string>>({});

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        if (!dados.nome.trim()) {
            novosErros.nome = "Informe o nome da categoria.";
        }

        if (!Number.isFinite(dados.valorLocacao) || dados.valorLocacao <= 0) {
            novosErros.valorLocacao = "Informe um valor maior que zero.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave({ ...dados, nome: dados.nome.trim() });
    };

    return (
        <Card title={dados.id ? "Editar categoria" : "Nova categoria"}>

            <Input
                label="Nome da categoria"
                name="nome"
                type="text"
                value={dados.nome}
                placeholder="Ex.: Econômico"
                onChange={value =>
                    setDados({ ...dados, nome: value })
                }
                error={erros.nome}
            />

            <Input
                label="Valor da diária (R$)"
                name="valorLocacao"
                type="number"
                value={String(dados.valorLocacao)}
                onChange={value =>
                    setDados({ ...dados, valorLocacao: Number(value) })
                }
                error={erros.valorLocacao}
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