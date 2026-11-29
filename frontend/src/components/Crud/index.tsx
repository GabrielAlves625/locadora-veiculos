import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "../Button";
import { Card } from "../Card";
import { Table } from "../Table";
import { Alert } from "../Alert";
import { Modal } from "../Modal";
import type { ApiService } from "../../service/api";

interface CrudProps<T extends { id?: string }> {
    titulo: string;
    service: ApiService<T>;
    columns: {
        label: string;
        render: (item: T) => ReactNode;
    }[];
    formulario: (
        item: T | null,
        salvar: (item: T) => void,
        cancelar: () => void,
        salvando: boolean
    ) => ReactNode;
    validar?: (item: T, registros: T[]) => string | Promise<string>;
    verificarExclusao?: (item: T) => Promise<string>;
    filtrar?: (item: T) => boolean;
}

export function Crud<T extends { id?: string }>({
    titulo,
    service,
    columns,
    formulario,
    validar,
    verificarExclusao,
    filtrar
}: CrudProps<T>) {

    const [registros, setRegistros] = useState<T[]>([]);
    const [edicao, setEdicao] = useState<T | null>(null);
    const [exclusao, setExclusao] = useState<T | null>(null);
    const [mostrarForm, setMostrarForm] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const limparAlertas = () => {
        setErro("");
        setSucesso("");
    };

    const carregar = useCallback(async () => {
        setCarregando(true);

        try {
            setRegistros(await service.listar());
            setErro("");
        } catch {
            setErro("Não foi possível carregar os dados. Verifique o servidor.");
        } finally {
            setCarregando(false);
        }
    }, [service]);

    useEffect(() => {
        void carregar();
    }, [carregar]);

    const cancelar = () => {
        setMostrarForm(false);
        setEdicao(null);
        limparAlertas();
    };

    const salvar = async (item: T) => {
        limparAlertas();
        setSalvando(true);

        try {
            const atuais = await service.listar();
            const mensagem = await validar?.(item, atuais);

            if (mensagem) {
                setErro(mensagem);
                return;
            }

            if (item.id) {
                await service.atualizar(item.id, item);
            } else {
                await service.criar(item);
            }

            cancelar();
            setSucesso("Registro salvo com sucesso!");
            await carregar();

        } catch {
            setErro("Não foi possível salvar o registro.");
        } finally {
            setSalvando(false);
        }
    };

    const excluir = async () => {
        if (!exclusao?.id || salvando) return;

        limparAlertas();
        setSalvando(true);

        try {
            const mensagem = await verificarExclusao?.(exclusao);

            if (mensagem) {
                setErro(mensagem);
                return;
            }

            await service.excluir(exclusao.id);
            setSucesso("Registro excluído com sucesso!");
            await carregar();

        } catch {
            setErro("Não foi possível excluir o registro.");
        } finally {
            setExclusao(null);
            setSalvando(false);
        }
    };

    const visiveis = filtrar
        ? registros.filter(filtrar)
        : registros;

    return (
        <div className="container py-3">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>{titulo}</h2>

                <Button
                    label="+ Novo cadastro"
                    variant="success"
                    fullWidth={false}
                    disabled={mostrarForm || carregando || salvando}
                    onClick={() => {
                        limparAlertas();
                        setEdicao(null);
                        setMostrarForm(true);
                    }}
                />
            </div>

            <Alert type="danger" message={erro} />
            <Alert type="success" message={sucesso} />

            {mostrarForm && (
                <div onChange={limparAlertas}>
                    {formulario(edicao, salvar, cancelar, salvando)}
                </div>
            )}

            <Card title="Registros cadastrados">
                {carregando ? (
                    <p>Carregando...</p>
                ) : (
                    <Table<T>
                        data={visiveis}
                        columns={columns}
                        onEdit={mostrarForm || salvando ? undefined : item => {
                            limparAlertas();
                            setEdicao(item);
                            setMostrarForm(true);
                        }}
                        onDelete={mostrarForm || salvando ? undefined : item => {
                            limparAlertas();
                            setExclusao(item);
                        }}
                    />
                )}

                <small className="text-secondary">
                    Total: {visiveis.length} registros
                </small>
            </Card>

            <Modal
                show={exclusao !== null}
                title="Confirmar exclusão"
                onClose={() => setExclusao(null)}
                onConfirm={excluir}
            >
                Deseja realmente excluir este registro?
            </Modal>

        </div>
    );
}