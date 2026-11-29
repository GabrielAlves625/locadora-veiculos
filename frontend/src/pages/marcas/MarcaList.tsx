import { Crud } from "../../components/Crud";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { MarcaForm } from "./MarcaForm";

export const MarcaList = () => {

    const validar = (marca: Marca, registros: Marca[]) => {
        const nome = marca.nome.trim()
            .replace(/\s+/g, " ")
            .toLowerCase();

        const duplicada = registros.some(registro =>
            registro.id !== marca.id &&
            registro.nome.trim()
                .replace(/\s+/g, " ")
                .toLowerCase() === nome
        );

        if (duplicada) {
            return "Esta marca já está cadastrada.";
        }

        return "";
    };

    const verificarExclusao = async (marca: Marca) => {
        const modelos = await modeloService.listar();

        if (modelos.some(modelo => modelo.marcaId === marca.id)) {
            return "Esta marca possui modelos vinculados e não pode ser excluída.";
        }

        return "";
    };

    return (
        <Crud<Marca>
            titulo="Marcas"
            service={marcaService}
            columns={[
                { label: "ID", render: marca => marca.id },
                { label: "Nome", render: marca => marca.nome }
            ]}
            formulario={(marca, salvar, cancelar, salvando) => (
                <MarcaForm
                    key={marca?.id || "nova"}
                    marca={marca}
                    onSave={salvar}
                    onCancel={cancelar}
                    salvando={salvando}
                />
            )}
            validar={validar}
            verificarExclusao={verificarExclusao}
        />
    );
};