import { Crud } from "../../components/Crud";
import type { Cliente } from "../../models/Cliente";
import { clienteService } from "../../services/clienteService";
import { locacaoService } from "../../services/locacaoService";
import { ClienteForm } from "./ClienteForm";

export const ClienteList = () => {

    return (
        <Crud<Cliente>
            titulo="Clientes"
            service={clienteService}

            columns={[
                { label: "Nome", render: c => c.nome },
                { label: "CPF", render: c => c.cpf },
                { label: "CNH", render: c => c.cnh },
                { label: "Telefone", render: c => c.telefone },
                { label: "E-mail", render: c => c.email }
            ]}

            formulario={(item, salvar, cancelar, salvando) => (
                <ClienteForm
                    key={item?.id || "novo"}
                    cliente={item}
                    onSave={salvar}
                    onCancel={cancelar}
                    salvando={salvando}
                />
            )}

            validar={(cliente, registros) => {
                const outros = registros.filter(
                    c => c.id !== cliente.id
                );

                if (outros.some(c =>
                    c.cpf.replace(/\D/g, "") === cliente.cpf
                )) {
                    return "Este CPF já está cadastrado.";
                }

                if (outros.some(c =>
                    c.cnh.replace(/\D/g, "") === cliente.cnh
                )) {
                    return "Esta CNH já está cadastrada.";
                }

                return "";
            }}

            verificarExclusao={async cliente => {
                const locacoes = await locacaoService.listar();

                if (locacoes.some(l => l.clienteId === cliente.id)) {
                    return "Este cliente possui locações vinculadas.";
                }

                return "";
            }}
        />
    );
};