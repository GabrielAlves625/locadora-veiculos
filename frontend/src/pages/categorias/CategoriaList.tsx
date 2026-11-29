import { Crud } from "../../components/Crud";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";
import { modeloService } from "../../service/modeloService";
import { CategoriaForm } from "./CategoriaForm";

export const CategoriaList = () => {

    const verificarExclusao = async (categoria: Categoria) => {
        const modelos = await modeloService.listar();

        if (modelos.some(m => m.categoriaId === categoria.id)) {
            return "Esta categoria possui modelos vinculados.";
        }

        return "";
    };

    return (
        <Crud<Categoria>
            titulo="Categorias"
            service={categoriaService}
            columns={[
                { label: "ID", render: c => c.id },
                { label: "Nome", render: c => c.nome },
                {
                    label: "Valor da diária",
                    render: c => c.valorLocacao.toLocaleString(
                        "pt-BR",
                        { style: "currency", currency: "BRL" }
                    )
                }
            ]}
            formulario={(categoria, salvar, cancelar, salvando) => (
                <CategoriaForm
                    key={categoria?.id || "nova"}
                    categoria={categoria}
                    onSave={salvar}
                    onCancel={cancelar}
                    salvando={salvando}
                />
            )}
            verificarExclusao={verificarExclusao}
        />
    );
};