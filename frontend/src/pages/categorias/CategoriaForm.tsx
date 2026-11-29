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
        const nome = dados.nome.trim().replace(/\s+/g, " ");

        if (!nome) {
            novosErros.nome = "Informe o nome da categoria.";
        } else if (!/^[\p{L} ]+$/u.test(nome)) {
            novosErros.nome = "O nome deve conter apenas letras e espaços.";
        }

        if (!Number.isFinite(dados.valorLocacao)) {
            novosErros.valorLocacao = "Informe o valor da diária.";
        } else if (dados.valorLocacao <= 0) {
            novosErros.valorLocacao = "Informe um valor maior que zero.";
        } else {
            const centavos = dados.valorLocacao * 100;

            if (!Number.isSafeInteger(Math.round(centavos)) ||
                Math.abs(centavos - Math.round(centavos)) > 0.00000001) {
                novosErros.valorLocacao = "Informe um valor com até duas casas decimais.";
            }
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave({ ...dados, nome });
    };

    return (
        <Card title={dados.id ? "Editar categoria" : "Nova categoria"}>

            <Input
                label="Nome da categoria"
                name="nome"
                type="text"
                value={dados.nome}
                placeholder="Ex.: Econômico"
                onChange={value => {
                    setDados({ ...dados, nome: value });
                    setErros({ ...erros, nome: "" });
                }}
                error={erros.nome}
            />

            <Input
                label="Valor da diária (R$)"
                name="valorLocacao"
                type="number"
                value={Number.isNaN(dados.valorLocacao)
                    ? ""
                    : String(dados.valorLocacao)}
                onChange={value => {
                    setDados({
                        ...dados,
                        valorLocacao: value === "" ? NaN : Number(value)
                    });
                    setErros({ ...erros, valorLocacao: "" });
                }}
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