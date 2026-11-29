import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Modal } from "../../components/Modal";
import { Card } from "../../components/Card";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../services/categoriaService";
import { modeloService } from "../../services/modeloService";
import { CategoriaForm } from "./CategoriaForm";

export const CategoriaList = () => {

    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [edicao, setEdicao] = useState<Categoria | null>(null);
    const [exclusao, setExclusao] = useState<Categoria | null>(null);

    const [mostrarForm, setMostrarForm] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const carregar = async () => {
        setCarregando(true);

        try {
            setCategorias(await categoriaService.listar());
        } catch {
            setErro("Não foi possível carregar as categorias.");
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        void carregar();
    }, []);

    const salvar = async (categoria: Categoria) => {
        setErro("");
        setSucesso("");
        setSalvando(true);

        try {
            if (categoria.id) {
                await categoriaService.atualizar(categoria.id, categoria);
            } else {
                await categoriaService.criar(categoria);
            }

            setSucesso("Categoria salva com sucesso!");
            setMostrarForm(false);
            setEdicao(null);
            await carregar();

        } catch {
            setErro("Não foi possível salvar a categoria.");
        } finally {
            setSalvando(false);
        }
    };

    const excluir = async () => {
        if (!exclusao?.id) return;

        setErro("");
        setSucesso("");

        try {
            const modelos = await modeloService.listar();

            if (modelos.some(m => m.categoriaId === exclusao.id)) {
                setErro("Esta categoria possui modelos vinculados.");
                return;
            }

            await categoriaService.excluir(exclusao.id);
            setSucesso("Categoria excluída com sucesso!");
            await carregar();

        } catch {
            setErro("Não foi possível excluir a categoria.");
        } finally {
            setExclusao(null);
        }
    };

    return (
        <div className="container py-3">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Categorias</h2>

                <Button
                    label="+ Nova categoria"
                    variant="success"
                    fullWidth={false}
                    disabled={mostrarForm || carregando}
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
                <CategoriaForm
                    key={edicao?.id || "nova"}
                    categoria={edicao}
                    onSave={salvar}
                    salvando={salvando}
                    onCancel={() => {
                        setMostrarForm(false);
                        setEdicao(null);
                    }}
                />
            )}

            <Card title="Categorias cadastradas">

                {carregando ? (
                    <p>Carregando categorias...</p>
                ) : (
                    <Table<Categoria>
                        data={categorias}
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
                        onEdit={mostrarForm ? undefined : c => {
                            setEdicao(c);
                            setMostrarForm(true);
                            setErro("");
                            setSucesso("");
                        }}
                        onDelete={mostrarForm ? undefined : setExclusao}
                    />
                )}

                <small className="text-secondary">
                    Total: {categorias.length} registros
                </small>

            </Card>

            <Modal
                show={exclusao !== null}
                title="Excluir categoria"
                onClose={() => setExclusao(null)}
                onConfirm={excluir}
            >
                Deseja excluir a categoria {exclusao?.nome}?
            </Modal>

        </div>
    );
};