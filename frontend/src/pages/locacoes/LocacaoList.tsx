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

import { locacaoService } from "../../services/locacaoService";
import { clienteService } from "../../services/clienteService";
import { veiculoService } from "../../services/veiculoService";
import { modeloService } from "../../services/modeloService";
import { categoriaService } from "../../services/categoriaService";
import { manutencaoService } from "../../services/manutencaoService";
import { contratoService } from "../../services/contratoService";
import { vistoriaService } from "../../services/vistoriaService";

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

            setErro(
                "Não foi possível carregar os dados. Verifique o JSON Server."
            );

        } finally {

            setCarregando(false);
        }
    };

    useEffect(() => {
        void carregar();
    }, []);

    const veiculosDisponiveis = veiculos.filter(veiculo => {

        const alugado = locacoes.some(
            l => l.veiculoId === veiculo.id &&
                 l.status === "ABERTA"
        );

        const emManutencao = manutencoes.some(
            m => m.veiculoId === veiculo.id &&
                 m.status === "EM_ANDAMENTO"
        );

        return !alugado && !emManutencao;
    });

    const locacoesFiltradas = locacoes.filter(locacao => {

        const statusValido =
            !filtroStatus || locacao.status === filtroStatus;

        const clienteValido =
            !filtroCliente || locacao.clienteId === filtroCliente;

        return statusValido && clienteValido;
    });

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

            const [locacoesAtuais, manutencoesAtuais] =
                await Promise.all([
                    locacaoService.listar(),
                    manutencaoService.listar()
                ]);

            const alugado = locacoesAtuais.some(
                l => l.veiculoId === locacao.veiculoId &&
                     l.status === "ABERTA"
            );

            if (alugado) {
                throw new Error("Este veículo já está alugado.");
            }

            const emManutencao = manutencoesAtuais.some(
                m => m.veiculoId === locacao.veiculoId &&
                     m.status === "EM_ANDAMENTO"
            );

            if (emManutencao) {
                throw new Error("Este veículo está em manutenção.");
            }

            const cliente = await clienteService.buscarPorId(
                locacao.clienteId
            );

            const hoje = new Date();

            const dataHoje =
                `${hoje.getFullYear()}-${String(
                    hoje.getMonth() + 1
                ).padStart(2, "0")}-${String(
                    hoje.getDate()
                ).padStart(2, "0")}`;

            if (
                !cliente.validadeCnh ||
                cliente.validadeCnh < dataHoje ||
                cliente.validadeCnh <
                    locacao.dataRetirada.slice(0, 10)
            ) {
                throw new Error("O cliente possui CNH vencida.");
            }

            const novaLocacao = await locacaoService.criar(locacao);

            locacaoId = novaLocacao.id ?? "";

            if (!locacaoId) {
                throw new Error("A locação não retornou um ID.");
            }

            const contrato = await contratoService.criar({

                numero: `CTR-${locacaoId}`,

                dataEmissao: dataHoje,

                termos:
                    "O cliente compromete-se a conservar o veículo " +
                    "e devolvê-lo na data prevista, responsabilizando-se " +
                    "pelos valores referentes à locação.",

                locacaoId
            });

            contratoId = contrato.id ?? "";

            const novaVistoria = await vistoriaService.criar({
                ...vistoria,
                locacaoId
            });

            vistoriaId = novaVistoria.id ?? "";

            setMostrarForm(false);

            await carregar();

            setSucesso(
                "Locação cadastrada com contrato e vistoria de retirada!"
            );

        } catch (error) {

            let falhaNaReversao = false;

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
                falhaNaReversao = true;
            }

            const mensagem = error instanceof Error
                ? error.message
                : "Não foi possível cadastrar a locação.";

            setErro(
                falhaNaReversao
                    ? mensagem + " Verifique os registros no servidor."
                    : mensagem
            );

        } finally {

            setSalvando(false);
        }
    };

    return (

        <div className="container py-3">

            <div className="d-flex justify-content-between
                align-items-center mb-4">

                <h2>Locações</h2>

                <Button
                    value="+ Nova locação"
                    variant="success"
                    fullWidth={false}
                    disabled={mostrarForm || carregando || !!erro}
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
                <div className="mb-3">
                    <Button
                        value="Tentar novamente"
                        variant="secondary"
                        fullWidth={false}
                        onClick={() => void carregar()}
                    />
                </div>
            )}

            {mostrarForm && (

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

            )}

            <Card title="Filtros de pesquisa">

                <div className="row g-3">

                    <div className="col-md-6">

                        <Select
                            label="Status"
                            name="filtroStatus"
                            value={filtroStatus}
                            options={[
                                { value: "", label: "Todos" },
                                { value: "ABERTA", label: "Aberta" },
                                { value: "FINALIZADA", label: "Finalizada" },
                                { value: "CANCELADA", label: "Cancelada" }
                            ]}
                            onChange={setFiltroStatus}
                        />

                    </div>

                    <div className="col-md-6">

                        <Select
                            label="Cliente"
                            name="filtroCliente"
                            value={filtroCliente}
                            options={[
                                { value: "", label: "Todos" },
                                ...clientes.map(c => ({
                                    value: c.id ?? "",
                                    label: c.nome
                                }))
                            ]}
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
                            render: l =>
                                clientes.find(
                                    c => c.id === l.clienteId
                                )?.nome ?? "-"
                        },

                        {
                            label: "Veículo",
                            render: l =>
                                veiculos.find(
                                    v => v.id === l.veiculoId
                                )?.placa ?? "-"
                        },

                        {
                            label: "Retirada",
                            render: l =>
                                new Date(
                                    l.dataRetirada
                                ).toLocaleString("pt-BR")
                        },

                        {
                            label: "Devolução prevista",
                            render: l =>
                                new Date(
                                    l.dataDevolucaoPrevista
                                ).toLocaleString("pt-BR")
                        },

                        {
                            label: "Valor total",
                            render: l =>
                                l.valorTotal.toLocaleString("pt-BR", {
                                    style: "currency",
                                    currency: "BRL"
                                })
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

                                    {l.status === "ABERTA"
                                        ? "Aberta"
                                        : l.status === "FINALIZADA"
                                            ? "Finalizada"
                                            : "Cancelada"}

                                </span>
                            )
                        },

                        {
                            label: "Ações",
                            render: l => (

                                <Button
                                    value="Detalhes"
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