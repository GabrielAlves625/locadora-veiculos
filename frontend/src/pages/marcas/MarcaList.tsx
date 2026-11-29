import { Crud } from "../../components/Crud";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { MarcaForm } from "./MarcaForm";

export const MarcaList = () => {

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
            verificarExclusao={verificarExclusao}
        />
    );
};