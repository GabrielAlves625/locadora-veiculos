import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Modal } from "../../components/Modal";
import { Card } from "../../components/Card";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../services/marcaService";
import { modeloService } from "../../services/modeloService";
import { MarcaForm } from "./MarcaForm";

export const MarcaList = () => {

    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [marcaEdicao, setMarcaEdicao] = useState<Marca | null>(null);
    const [marcaExclusao, setMarcaExclusao] = useState<Marca | null>(null);

    const [mostrarForm, setMostrarForm] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const carregar = async () => {
        setCarregando(true);

        try {
            const dados = await marcaService.listar();
            setMarcas(dados);
        } catch {
            setErro("Não foi possível carregar as marcas. Verifique o servidor.");
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        void carregar();
    }, []);

    const salvar = async (marca: Marca) => {
        setErro("");
        setSucesso("");
        setSalvando(true);

        try {
            if (marca.id) {
                await marcaService.atualizar(marca.id, marca);
            } else {
                await marcaService.criar(marca);
            }

            setSucesso("Marca salva com sucesso!");
            setMostrarForm(false);
            setMarcaEdicao(null);

            await carregar();

        } catch {
            setErro("Não foi possível salvar a marca.");
        } finally {
            setSalvando(false);
        }
    };

    const excluir = async () => {
        if (!marcaExclusao?.id) return;

        setErro("");
        setSucesso("");

        try {
            const modelos = await modeloService.listar();

            const possuiVinculo = modelos.some(
                modelo => modelo.marcaId === marcaExclusao.id
            );

            if (possuiVinculo) {
                setErro("Esta marca possui modelos vinculados e não pode ser excluída.");
                return;
            }

            await marcaService.excluir(marcaExclusao.id);

            setSucesso("Marca excluída com sucesso!");
            await carregar();

        } catch {
            setErro("Não foi possível excluir a marca.");
        } finally {
            setMarcaExclusao(null);
        }
    };

    return (
        <div className="container py-3">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Marcas</h2>

                <Button
                    label="+ Nova marca"
                    variant="success"
                    fullWidth={false}
                    disabled={mostrarForm || carregando}
                    onClick={() => {
                        setMarcaEdicao(null);
                        setMostrarForm(true);
                        setErro("");
                        setSucesso("");
                    }}
                />
            </div>

            <Alert type="danger" message={erro} />
            <Alert type="success" message={sucesso} />

            {mostrarForm && (
                <MarcaForm
                    key={marcaEdicao?.id || "nova"}
                    marca={marcaEdicao}
                    onSave={salvar}
                    salvando={salvando}
                    onCancel={() => {
                        setMostrarForm(false);
                        setMarcaEdicao(null);
                    }}
                />
            )}

            <Card title="Marcas cadastradas">

                {carregando ? (
                    <p>Carregando marcas...</p>
                ) : (
                    <Table<Marca>
                        data={marcas}
                        columns={[
                            {
                                label: "ID",
                                render: marca => marca.id
                            },
                            {
                                label: "Nome",
                                render: marca => marca.nome
                            }
                        ]}
                        onEdit={mostrarForm ? undefined : marca => {
                            setMarcaEdicao(marca);
                            setMostrarForm(true);
                            setErro("");
                            setSucesso("");
                        }}
                        onDelete={mostrarForm ? undefined : marca =>
                            setMarcaExclusao(marca)
                        }
                    />
                )}

                <small className="text-secondary">
                    Total: {marcas.length} registros
                </small>

            </Card>

            <Modal
                show={marcaExclusao !== null}
                title="Excluir marca"
                onClose={() => setMarcaExclusao(null)}
                onConfirm={excluir}
            >
                Deseja excluir a marca {marcaExclusao?.nome}?
            </Modal>

        </div>
    );
};