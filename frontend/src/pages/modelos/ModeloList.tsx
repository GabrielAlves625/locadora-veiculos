
import { useEffect, useState } from "react";
import { Crud } from "../../components/Crud";
import { Alert } from "../../components/Alert";

import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";

import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { categoriaService } from "../../service/categoriaService";
import { veiculoService } from "../../service/veiculoService";

import { ModeloForm } from "./ModeloForm";

export const ModeloList = () => {

    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const carregar = async () => {
        try {
            setMarcas(await marcaService.listar());
            setCategorias(await categoriaService.listar());
        } catch {
            setErro("Não foi possível carregar os dados. Verifique o servidor.");
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        void carregar();
    }, []);

    const validar = (modelo: Modelo, registros: Modelo[]) => {

        const duplicado = registros.some(m =>
            m.id !== modelo.id &&
            m.nome.trim().toLowerCase() === modelo.nome.trim().toLowerCase() &&
            m.ano === modelo.ano &&
            m.marcaId === modelo.marcaId &&
            m.categoriaId === modelo.categoriaId
        );

        if (duplicado) {
            return "Este modelo já está cadastrado.";
        }

        return "";
    };

    const verificarExclusao = async (modelo: Modelo) => {
        const veiculos = await veiculoService.listar();

        if (veiculos.some(v => v.modeloId === modelo.id)) {
            return "Este modelo possui veículos vinculados.";
        }

        return "";
    };

    if (carregando) {
        return <p>Carregando...</p>;
    }

    if (erro) {
        return <Alert type="danger" message={erro} />;
    }

    return (
        <Crud<Modelo>
            titulo="Modelos"
            service={modeloService}
            columns={[
                { label: "ID", render: m => m.id },
                { label: "Nome", render: m => m.nome },
                { label: "Ano", render: m => m.ano },
                {
                    label: "Marca",
                    render: m => marcas.find(
                        marca => marca.id === m.marcaId
                    )?.nome || "Não encontrada"
                },
                {
                    label: "Categoria",
                    render: m => categorias.find(
                        c => c.id === m.categoriaId
                    )?.nome || "Não encontrada"
                }
            ]}
            formulario={(modelo, salvar, cancelar, salvando) => (
                <ModeloForm
                    key={modelo?.id || "novo"}
                    modelo={modelo}
                    marcas={marcas}
                    categorias={categorias}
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

