import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Modal } from "../../components/Modal";
import { Card } from "../../components/Card";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";
import { modeloService } from "../../services/modeloService";
import { marcaService } from "../../services/marcaService";
import { categoriaService } from "../../services/categoriaService";
import { veiculoService } from "../../services/veiculoService";
import { ModeloForm } from "./ModeloForm";

export const ModeloList = () => {

    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);

    const [edicao, setEdicao] = useState<Modelo | null>(null);
    const [exclusao, setExclusao] = useState<Modelo | null>(null);

    const [mostrarForm, setMostrarForm] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const carregar = async () => {
        setCarregando(true);

        try {
            const [listaModelos, listaMarcas, listaCategorias] =
                await Promise.all([
                    modeloService.listar(),
                    marcaService.listar(),
                    categoriaService.listar()
                ]);

            setModelos(listaModelos);
            setMarcas(listaMarcas);
            setCategorias(listaCategorias);

        } catch {
            setErro("Não foi possível carregar os modelos. Verifique o servidor.");
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        void carregar();
    }, []);

    const salvar = async (modelo: Modelo) => {
        setErro("");
        setSucesso("");
        setSalvando(true);

        try {
            if (modelo.id) {
                await modeloService.atualizar(modelo.id, modelo);
            } else {
                await modeloService.criar(modelo);
            }

            setSucesso("Modelo salvo com sucesso!");
            setMostrarForm(false);
            setEdicao(null);
            await carregar();

        } catch {
            setErro("Não foi possível salvar o modelo.");
        } finally {
            setSalvando(false);
        }
    };

    const excluir = async () => {
        if (!exclusao?.id) return;

        setErro("");
        setSucesso("");

        try {
            const veiculos = await veiculoService.listar();

            if (veiculos.some(v => v.modeloId === exclusao.id)) {
                setErro("Este modelo possui veículos vinculados.");
                return;
            }

            await modeloService.excluir(exclusao.id);
            setSucesso("Modelo excluído com sucesso!");
            await carregar();

        } catch {
            setErro("Não foi possível excluir o modelo.");
        } finally {
            setExclusao(null);
        }
    };

    return (
        <div className="container py-3">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Modelos</h2>

                <Button
                    label="+ Novo modelo"
                    variant="success"
                    fullWidth={false}
                    disabled={mostrarForm || carregando ||
                        !marcas.length || !categorias.length}
                    onClick={() => {
                        setEdicao(null);
                        setMostrarForm(true);
                        setErro("");
                        setSucesso("");
                    }}
                />
            </div>

            <Alert type="danger" message={erro} />
            <Alert type="success" message={sucesso} />

            {mostrarForm && (
                <ModeloForm
                    key={edicao?.id || "novo"}
                    modelo={edicao}
                    marcas={marcas}
                    categorias={categorias}
                    onSave={salvar}
                    salvando={salvando}
                    onCancel={() => {
                        setMostrarForm(false);
                        setEdicao(null);
                    }}
                />
            )}

            <Card title="Modelos cadastrados">

                {carregando ? (
                    <p>Carregando modelos...</p>
                ) : (
                    <Table<Modelo>
                        data={modelos}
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
                        onEdit={mostrarForm ? undefined : m => {
                            setEdicao(m);
                            setMostrarForm(true);
                            setErro("");
                            setSucesso("");
                        }}
                        onDelete={mostrarForm ? undefined : setExclusao}
                    />
                )}

                <small className="text-secondary">
                    Total: {modelos.length} registros
                </small>

            </Card>

            <Modal
                show={exclusao !== null}
                title="Excluir modelo"
                onClose={() => setExclusao(null)}
                onConfirm={excluir}
            >
                Deseja excluir o modelo {exclusao?.nome}?
            </Modal>

        </div>
    );
};