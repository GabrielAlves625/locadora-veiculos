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

    const [erro, setErro] = useState("");

    const salvar = () => {
        const cpf = dados.cpf.replace(/\D/g, "");
        const cnh = dados.cnh.replace(/\D/g, "");

        if (!dados.nome.trim() || !dados.telefone.trim() ||
            !dados.email.trim() || !dados.endereco.trim() ||
            !dados.validadeCnh) {
            setErro("Preencha todos os campos.");
            return;
        }

        if (cpf.length !== 11 || cnh.length !== 11) {
            setErro("CPF e CNH devem possuir 11 dígitos.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
            setErro("Informe um e-mail válido.");
            return;
        }

        setErro("");
        onSave({ ...dados, cpf, cnh });
    };

    return (
        <Card title={dados.id ? "Editar cliente" : "Novo cliente"}>

            {erro && (
                <div className="alert alert-danger">{erro}</div>
            )}

            <div className="row g-3">

                <div className="col-md-6">
                    <Input
                        label="Nome completo"
                        name="nome"
                        type="text"
                        value={dados.nome}
                        onChange={v => setDados({ ...dados, nome: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="CPF"
                        name="cpf"
                        type="text"
                        value={dados.cpf}
                        onChange={v => setDados({ ...dados, cpf: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="CNH"
                        name="cnh"
                        type="text"
                        value={dados.cnh}
                        onChange={v => setDados({ ...dados, cnh: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Validade da CNH"
                        name="validadeCnh"
                        type="date"
                        value={dados.validadeCnh}
                        onChange={v => setDados({ ...dados, validadeCnh: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="Telefone"
                        name="telefone"
                        type="text"
                        value={dados.telefone}
                        onChange={v => setDados({ ...dados, telefone: v })}
                    />
                </div>

                <div className="col-md-6">
                    <Input
                        label="E-mail"
                        name="email"
                        type="email"
                        value={dados.email}
                        onChange={v => setDados({ ...dados, email: v })}
                    />
                </div>

                <div className="col-12">
                    <Input
                        label="Endereço"
                        name="endereco"
                        type="text"
                        value={dados.endereco}
                        onChange={v => setDados({ ...dados, endereco: v })}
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