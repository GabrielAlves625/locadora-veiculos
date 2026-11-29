
import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Card } from "../../components/Card";
import { modeloInicial, type Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";

interface ModeloFormProps {
    modelo: Modelo | null;
    marcas: Marca[];
    categorias: Categoria[];
    onSave: (modelo: Modelo) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const ModeloForm = ({
    modelo, marcas, categorias, onSave, onCancel, salvando
}: ModeloFormProps) => {

    const [dados, setDados] = useState<Modelo>(
        modelo || modeloInicial
    );

    const [erros, setErros] = useState<Record<string, string>>({});

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        if (!dados.nome.trim()) {
            novosErros.nome = "Informe o nome do modelo.";
        } else if (!/[a-zA-ZÀ-ÿ]/.test(dados.nome)) {
            novosErros.nome = "O nome deve possuir pelo menos uma letra.";
        }

        if (!Number.isInteger(dados.ano) ||
            dados.ano < 1900 ||
            dados.ano > new Date().getFullYear() + 1) {
            novosErros.ano = "Informe um ano válido.";
        }

        if (!dados.marcaId) {
            novosErros.marcaId = "Selecione uma marca.";
        }

        if (!dados.categoriaId) {
            novosErros.categoriaId = "Selecione uma categoria.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave({ ...dados, nome: dados.nome.trim() });
    };

    return (
        <Card title={dados.id ? "Editar modelo" : "Novo modelo"}>

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Nome do modelo"
                        name="nome"
                        type="text"
                        value={dados.nome}
                        placeholder="Ex.: Gol"
                        onChange={value => {
                            setDados({ ...dados, nome: value });
                            setErros({ ...erros, nome: "" });
                        }}
                        error={erros.nome}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Ano"
                        name="ano"
                        type="number"
                        value={Number.isNaN(dados.ano) ? "" : String(dados.ano)}
                        onChange={value => {
                            setDados({
                                ...dados,
                                ano: value === "" ? NaN : Number(value)
                            });
                            setErros({ ...erros, ano: "" });
                        }}
                        error={erros.ano}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Marca"
                        name="marcaId"
                        value={dados.marcaId}
                        options={marcas.map(m => ({
                            value: m.id || "",
                            label: m.nome
                        }))}
                        onChange={value => {
                            setDados({ ...dados, marcaId: value });
                            setErros({ ...erros, marcaId: "" });
                        }}
                        error={erros.marcaId}
                    />
                </div>

                <div className="col-md-6">
                    <Select
                        label="Categoria"
                        name="categoriaId"
                        value={dados.categoriaId}
                        options={categorias.map(c => ({
                            value: c.id || "",
                            label: c.nome
                        }))}
                        onChange={value => {
                            setDados({ ...dados, categoriaId: value });
                            setErros({ ...erros, categoriaId: "" });
                        }}
                        error={erros.categoriaId}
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
