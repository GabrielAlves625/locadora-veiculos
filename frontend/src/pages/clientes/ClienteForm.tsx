
import { useState } from "react";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Card } from "../../components/Card";
import { clienteInicial, type Cliente } from "../../models/Cliente";

interface ClienteFormProps {
    cliente: Cliente | null;
    onSave: (cliente: Cliente) => void;
    onCancel: () => void;
    salvando: boolean;
}

export const ClienteForm = ({
    cliente, onSave, onCancel, salvando
}: ClienteFormProps) => {

    const [dados, setDados] = useState<Cliente>(
        cliente || clienteInicial
    );

    const [erros, setErros] = useState<Record<string, string>>({});

    const salvar = () => {
        const novosErros: Record<string, string> = {};

        const nome = dados.nome.trim().replace(/\s+/g, " ");
        const cpf = dados.cpf.replace(/\D/g, "");
        const cnh = dados.cnh.replace(/\D/g, "");
        const telefone = dados.telefone.trim();
        const email = dados.email.trim();
        const endereco = dados.endereco.trim();

        if (!nome) {
            novosErros.nome = "Informe o nome completo.";
        } else if (!/^[\p{L} ]+$/u.test(nome)) {
            novosErros.nome = "O nome deve conter apenas letras e espaços.";
        }

        if (!/^[0-9.\-\s]+$/.test(dados.cpf) ||
            cpf.length !== 11) {
            novosErros.cpf = "O CPF deve possuir 11 dígitos e não pode conter letras.";
        } else if (/^(\d)\1{10}$/.test(cpf)) {
            novosErros.cpf = "Informe um CPF válido.";
        }

        if (!/^[0-9\s]+$/.test(dados.cnh) ||
            cnh.length !== 11) {
            novosErros.cnh = "A CNH deve possuir 11 dígitos e não pode conter letras.";
        } else if (/^(\d)\1{10}$/.test(cnh)) {
            novosErros.cnh = "Informe uma CNH válida.";
        }

        const anoValidade = Number(dados.validadeCnh.split("-")[0]);

        if (!dados.validadeCnh ||
            !Number.isFinite(Date.parse(dados.validadeCnh)) ||
            anoValidade < 1900 ||
            anoValidade > new Date().getFullYear() + 10) {
            novosErros.validadeCnh = "Informe uma data de validade válida.";
        }

        if (!/^[0-9()+\s-]+$/.test(telefone) ||
            !/^(?:\+55)?\d{10,11}$/.test(
                telefone.replace(/[\s()-]/g, "")
            )) {
            novosErros.telefone = "Informe um telefone válido com DDD.";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            novosErros.email = "Informe um e-mail válido.";
        }

        if (!endereco) {
            novosErros.endereco = "Informe o endereço.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) return;

        onSave({
            ...dados,
            nome,
            cpf,
            cnh,
            telefone,
            email,
            endereco
        });
    };

    return (
        <Card title={dados.id ? "Editar cliente" : "Novo cliente"}>

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Nome completo"
                        name="nome"
                        type="text"
                        value={dados.nome}
                        onChange={v => {
                            setDados({ ...dados, nome: v });
                            setErros({ ...erros, nome: "" });
                        }}
                        error={erros.nome}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="CPF"
                        name="cpf"
                        type="text"
                        value={dados.cpf}
                        onChange={v => {
                            setDados({ ...dados, cpf: v });
                            setErros({ ...erros, cpf: "" });
                        }}
                        error={erros.cpf}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="CNH"
                        name="cnh"
                        type="text"
                        value={dados.cnh}
                        onChange={v => {
                            setDados({ ...dados, cnh: v });
                            setErros({ ...erros, cnh: "" });
                        }}
                        error={erros.cnh}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Validade da CNH"
                        name="validadeCnh"
                        type="date"
                        value={dados.validadeCnh}
                        onChange={v => {
                            setDados({ ...dados, validadeCnh: v });
                            setErros({ ...erros, validadeCnh: "" });
                        }}
                        error={erros.validadeCnh}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Telefone"
                        name="telefone"
                        type="text"
                        value={dados.telefone}
                        onChange={v => {
                            setDados({ ...dados, telefone: v });
                            setErros({ ...erros, telefone: "" });
                        }}
                        error={erros.telefone}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="E-mail"
                        name="email"
                        type="email"
                        value={dados.email}
                        onChange={v => {
                            setDados({ ...dados, email: v });
                            setErros({ ...erros, email: "" });
                        }}
                        error={erros.email}
                    />
                </div>

                <div className="col-12">
                    <Input
                        label="Endereço"
                        name="endereco"
                        type="text"
                        value={dados.endereco}
                        onChange={v => {
                            setDados({ ...dados, endereco: v });
                            setErros({ ...erros, endereco: "" });
                        }}
                        error={erros.endereco}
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
