
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Select } from "../../components/Select";
import { LocacaoForm } from "./LocacaoForm";

import type { Locacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Categoria } from "../../models/Categoria";
import type { Manutencao } from "../../models/Manutencao";
import type { Vistoria } from "../../models/Vistoria";

import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { categoriaService } from "../../service/categoriaService";
import { manutencaoService } from "../../service/manutencaoService";
import { contratoService } from "../../service/contratoService";
import { vistoriaService } from "../../service/vistoriaService";

export const LocacaoList = () => {

    const navigate = useNavigate();

    const [locacoes, setLocacoes] = useState<Locacao[]>([]);
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);

    const [mostrarForm, setMostrarForm] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const [filtroStatus, setFiltroStatus] = useState("");
    const [filtroCliente, setFiltroCliente] = useState("");

    const carregar = async () => {
        setCarregando(true);

        try {
            const [l, c, v, m, cat, man] = await Promise.all([
                locacaoService.listar(),
                clienteService.listar(),
                veiculoService.listar(),
                modeloService.listar(),
                categoriaService.listar(),
                manutencaoService.listar()
            ]);

            setLocacoes(l);
            setClientes(c);
            setVeiculos(v);
            setModelos(m);
            setCategorias(cat);
            setManutencoes(man);
            setErro("");

        } catch {
            setErro("Não foi possível carregar os dados. Verifique o JSON Server.");
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        void carregar();
    }, []);

    const verificarDisponibilidade = (
        veiculoId: string,
        listaLocacoes: Locacao[],
        listaManutencoes: Manutencao[]
    ) => {
        if (listaLocacoes.some(l =>
            l.veiculoId === veiculoId &&
            l.status === "ABERTA"
        )) {
            return "Este veículo já está alugado.";
        }

        if (listaManutencoes.some(m =>
            m.veiculoId === veiculoId &&
            m.status === "EM_ANDAMENTO"
        )) {
            return "Este veículo está em manutenção.";
        }

        return "";
    };

    const veiculosDisponiveis = veiculos.filter(v =>
        v.id && !verificarDisponibilidade(
            v.id, locacoes, manutencoes
        )
    );

    const locacoesFiltradas = locacoes.filter(l =>
        (!filtroStatus || l.status === filtroStatus) &&
        (!filtroCliente || l.clienteId === filtroCliente)
    );

    const salvar = async (
        locacao: Locacao,
        vistoria: Vistoria
    ) => {
        setSalvando(true);
        setErro("");
        setSucesso("");

        let locacaoId = "";
        let contratoId = "";
        let vistoriaId = "";

        try {
            const [listaLocacoes, listaManutencoes] = await Promise.all([
                locacaoService.listar(),
                manutencaoService.listar()
            ]);

            const mensagem = verificarDisponibilidade(
                locacao.veiculoId,
                listaLocacoes,
                listaManutencoes
            );

            if (mensagem) {
                throw new Error(mensagem);
            }

            const cliente = await clienteService.buscarPorId(
                locacao.clienteId
            );

            const hoje = new Date();
            const ano = hoje.getFullYear();
            const mes = String(hoje.getMonth() + 1).padStart(2, "0");
            const dia = String(hoje.getDate()).padStart(2, "0");

            const dataHoje = `${ano}-${mes}-${dia}`;

            if (!cliente.validadeCnh ||
                !Number.isFinite(Date.parse(cliente.validadeCnh)) ||
                cliente.validadeCnh.slice(0, 10) < dataHoje ||
                cliente.validadeCnh.slice(0, 10) <
                    locacao.dataRetirada.slice(0, 10)) {
                throw new Error("O cliente possui CNH vencida ou inválida.");
            }

            const novaLocacao = await locacaoService.criar(locacao);

            locacaoId = novaLocacao.id || "";

            if (!locacaoId) {
                throw new Error("A locação não retornou um ID.");
            }

            const contrato = await contratoService.criar({
                numero: `CTR-${locacaoId}`,
                dataEmissao: dataHoje,
                termos: "O cliente deve conservar e devolver o veículo na data prevista.",
                locacaoId
            });

            contratoId = contrato.id || "";

            const novaVistoria = await vistoriaService.criar({
                ...vistoria,
                locacaoId
            });

            vistoriaId = novaVistoria.id || "";

            setMostrarForm(false);

            await carregar();

            setSucesso(
                "Locação cadastrada com contrato e vistoria de retirada!"
            );

        } catch (error) {
            let mensagem = error instanceof Error
                ? error.message
                : "Não foi possível cadastrar a locação.";

            try {
                if (vistoriaId) {
                    await vistoriaService.excluir(vistoriaId);
                }

                if (contratoId) {
                    await contratoService.excluir(contratoId);
                }

                if (locacaoId) {
                    await locacaoService.excluir(locacaoId);
                }

            } catch {
                mensagem += " Verifique os registros no servidor.";
            }

            setErro(mensagem);

        } finally {
            setSalvando(false);
        }
    };

    const moeda = (valor: number) =>
        valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    const data = (valor: string) =>
        new Date(valor).toLocaleString("pt-BR");

    return (
        <div className="container py-3">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <h2>Locações</h2>

                <Button
                    label="+ Nova locação"
                    variant="success"
                    fullWidth={false}
                    disabled={
                        mostrarForm ||
                        carregando ||
                        salvando ||
                        !!erro
                    }
                    onClick={() => {
                        setSucesso("");
                        setErro("");
                        setMostrarForm(true);
                    }}
                />

            </div>

            <Alert type="danger" message={erro} />
            <Alert type="success" message={sucesso} />

            {carregando && <p>Carregando registros...</p>}

            {erro && !mostrarForm && (
                <Button
                    label="Tentar novamente"
                    variant="secondary"
                    fullWidth={false}
                    onClick={() => void carregar()}
                />
            )}

            {mostrarForm && (
                <div onChange={() => setErro("")}>
                    <LocacaoForm
                        clientes={clientes}
                        veiculos={veiculosDisponiveis}
                        modelos={modelos}
                        categorias={categorias}
                        salvando={salvando}
                        onSave={salvar}
                        onCancel={() => {
                            setMostrarForm(false);
                            setErro("");
                        }}
                    />
                </div>
            )}

            <Card title="Filtros de pesquisa">

                <div className="row g-3">

                    <div className="col-md-6">
                        <Select
                            label="Status"
                            name="filtroStatus"
                            value={filtroStatus}
                            options={[
                                {
                                    value: "ABERTA",
                                    label: "Aberta"
                                },
                                {
                                    value: "FINALIZADA",
                                    label: "Finalizada"
                                },
                                {
                                    value: "CANCELADA",
                                    label: "Cancelada"
                                }
                            ]}
                            onChange={setFiltroStatus}
                        />
                    </div>

                    <div className="col-md-6">
                        <Select
                            label="Cliente"
                            name="filtroCliente"
                            value={filtroCliente}
                            options={clientes.map(c => ({
                                value: c.id || "",
                                label: c.nome
                            }))}
                            onChange={setFiltroCliente}
                        />
                    </div>

                </div>

            </Card>

            <Card title="Locações cadastradas">

                <Table<Locacao>
                    data={locacoesFiltradas}
                    columns={[
                        {
                            label: "Cliente",
                            render: l => clientes.find(
                                c => c.id === l.clienteId
                            )?.nome || "-"
                        },
                        {
                            label: "Veículo",
                            render: l => veiculos.find(
                                v => v.id === l.veiculoId
                            )?.placa || "-"
                        },
                        {
                            label: "Retirada",
                            render: l => data(l.dataRetirada)
                        },
                        {
                            label: "Devolução prevista",
                            render: l => data(l.dataDevolucaoPrevista)
                        },
                        {
                            label: "Valor total",
                            render: l => moeda(l.valorTotal)
                        },
                        {
                            label: "Status",
                            render: l => (
                                <span className={`badge ${
                                    l.status === "ABERTA"
                                        ? "bg-primary"
                                        : l.status === "FINALIZADA"
                                            ? "bg-success"
                                            : "bg-danger"
                                }`}>
                                    {l.status}
                                </span>
                            )
                        },
                        {
                            label: "Ações",
                            render: l => (
                                <Button
                                    label="Detalhes"
                                    variant="primary"
                                    size="sm"
                                    fullWidth={false}
                                    disabled={!l.id}
                                    onClick={() =>
                                        navigate(`/locacoes/${l.id}`)
                                    }
                                />
                            )
                        }
                    ]}
                />

                <small className="text-muted">
                    Total: {locacoesFiltradas.length} registros
                </small>

            </Card>

        </div>
    );
};
