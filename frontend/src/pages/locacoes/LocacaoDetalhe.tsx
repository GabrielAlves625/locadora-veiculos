import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";

import { DevolucaoForm } from "./DevolucaoForm";
import { PagamentoForm } from "./PagamentoForm";

import type { Locacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Contrato } from "../../models/Contrato";
import type { Vistoria } from "../../models/Vistoria";
import type { Pagamento } from "../../models/Pagamento";
import type { NotaFiscal } from "../../models/NotaFiscal";

import { locacaoService } from "../../services/locacaoService";
import { clienteService } from "../../services/clienteService";
import { veiculoService } from "../../services/veiculoService";
import { contratoService } from "../../services/contratoService";
import { vistoriaService } from "../../services/vistoriaService";
import { pagamentoService } from "../../services/pagamentoService";
import { notaFiscalService } from "../../services/notaFiscalService";

import { calcularDiarias } from "../../services/locacaoUtils";

export const LocacaoDetalhe = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [locacao, setLocacao] = useState<Locacao>();
    const [cliente, setCliente] = useState<Cliente>();
    const [veiculo, setVeiculo] = useState<Veiculo>();
    const [contrato, setContrato] = useState<Contrato>();
    const [vistorias, setVistorias] = useState<Vistoria[]>([]);
    const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
    const [notaFiscal, setNotaFiscal] = useState<NotaFiscal>();

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [mostrarDevolucao, setMostrarDevolucao] = useState(false);
    const [mostrarPagamento, setMostrarPagamento] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const carregar = async () => {

        setCarregando(true);
        setErro("");

        try {

            if (!id) {
                throw new Error("Locação não identificada.");
            }

            const dadosLocacao =
                await locacaoService.buscarPorId(id);

            const [c, v, contratos, vis, pag, notas] =
                await Promise.all([
                    clienteService.buscarPorId(dadosLocacao.clienteId),
                    veiculoService.buscarPorId(dadosLocacao.veiculoId),
                    contratoService.listar(),
                    vistoriaService.listar(),
                    pagamentoService.listar(),
                    notaFiscalService.listar()
                ]);

            setLocacao(dadosLocacao);
            setCliente(c);
            setVeiculo(v);

            setContrato(
                contratos.find(item => item.locacaoId === id)
            );

            setVistorias(
                vis.filter(item => item.locacaoId === id)
            );

            setPagamentos(
                pag.filter(item => item.locacaoId === id)
            );

            setNotaFiscal(
                notas.find(item => item.locacaoId === id)
            );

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
    }, [id]);

    const devolver = async (vistoria: Vistoria) => {

        if (!id || !locacao || !veiculo?.id) {
            return;
        }

        setSalvando(true);
        setErro("");
        setSucesso("");

        let vistoriaId = "";
        let veiculoAtualizado = false;

        try {

            const locacaoAtual =
                await locacaoService.buscarPorId(id);

            if (locacaoAtual.status !== "ABERTA") {
                throw new Error("Esta locação não está aberta.");
            }

            if (vistoria.km < locacaoAtual.kmRetirada) {
                throw new Error("Quilometragem de devolução inválida.");
            }

            const diariasPrevistas = calcularDiarias(
                locacaoAtual.dataRetirada,
                locacaoAtual.dataDevolucaoPrevista
            );

            const diariasReais = calcularDiarias(
                locacaoAtual.dataRetirada,
                vistoria.data
            );

            if (diariasPrevistas <= 0 || diariasReais <= 0) {
                throw new Error("Datas da locação inválidas.");
            }

            const valorDiaria =
                locacaoAtual.valorTotal / diariasPrevistas;

            const valorFinal = diariasReais * valorDiaria;

            const novaVistoria =
                await vistoriaService.criar(vistoria);

            vistoriaId = novaVistoria.id ?? "";

            await veiculoService.atualizar(veiculo.id, {
                ...veiculo,
                kmRodado: vistoria.km
            });

            veiculoAtualizado = true;

            await locacaoService.atualizar(id, {
                ...locacaoAtual,
                dataDevolucaoReal: vistoria.data,
                kmDevolucao: vistoria.km,
                valorTotal: valorFinal,
                status: "FINALIZADA"
            });

            setMostrarDevolucao(false);

            await carregar();

            setSucesso("Devolução registrada com sucesso!");

        } catch (error) {

            let falhaNaReversao = false;

            try {

                if (veiculoAtualizado) {
                    await veiculoService.atualizar(veiculo.id, veiculo);
                }

                if (vistoriaId) {
                    await vistoriaService.excluir(vistoriaId);
                }

            } catch {
                falhaNaReversao = true;
            }

            const mensagem = error instanceof Error
                ? error.message
                : "Não foi possível registrar a devolução.";

            setErro(
                falhaNaReversao
                    ? mensagem + " Verifique os registros no servidor."
                    : mensagem
            );

        } finally {

            setSalvando(false);
        }
    };

    const salvarPagamento = async (pagamento: Pagamento) => {

        setSalvando(true);
        setErro("");
        setSucesso("");

        try {

            await pagamentoService.criar(pagamento);

            setMostrarPagamento(false);

            await carregar();

            setSucesso("Pagamento registrado com sucesso!");

        } catch {

            setErro("Não foi possível registrar o pagamento.");

        } finally {

            setSalvando(false);
        }
    };

    const emitirNotaFiscal = async () => {

        if (!id) {
            return;
        }

        setSalvando(true);
        setErro("");
        setSucesso("");

        try {

            const locacaoAtual =
                await locacaoService.buscarPorId(id);

            if (locacaoAtual.status !== "FINALIZADA") {
                throw new Error(
                    "A locação precisa estar finalizada."
                );
            }

            const notas = await notaFiscalService.listar();

            const notaExistente = notas.some(
                nota => nota.locacaoId === id
            );

            if (notaExistente) {
                throw new Error(
                    "Esta locação já possui nota fiscal."
                );
            }

            const hoje = new Date();

            const dataEmissao =
                `${hoje.getFullYear()}-${String(
                    hoje.getMonth() + 1
                ).padStart(2, "0")}-${String(
                    hoje.getDate()
                ).padStart(2, "0")}`;

            await notaFiscalService.criar({
                numero: `NF-${id}`,
                serie: "1",
                dataEmissao,
                valor: locacaoAtual.valorTotal,
                locacaoId: id
            });

            await carregar();

            setSucesso("Nota fiscal emitida com sucesso!");

        } catch (error) {

            setErro(
                error instanceof Error
                    ? error.message
                    : "Não foi possível emitir a nota fiscal."
            );

        } finally {

            setSalvando(false);
        }
    };

    const moeda = (valor: number) =>
        valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    const data = (valor?: string) =>
        valor ? new Date(valor).toLocaleString("pt-BR") : "-";

    return (

        <div className="container py-3">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <h2>Detalhes da locação</h2>

                <Button
                    value="Voltar"
                    variant="secondary"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={() => navigate("/locacoes")}
                />

            </div>

            <Alert type="danger" message={erro} />
            <Alert type="success" message={sucesso} />

            {carregando && <p>Carregando informações...</p>}

            {erro && !salvando && (
                <Button
                    value="Tentar novamente"
                    variant="secondary"
                    fullWidth={false}
                    onClick={() => void carregar()}
                />
            )}

            {!carregando && locacao && (

                <>

                    <Card title="Informações da locação">

                        <p><strong>Status:</strong> {locacao.status}</p>

                        <p>
                            <strong>Retirada:</strong>{" "}
                            {data(locacao.dataRetirada)}
                        </p>

                        <p>
                            <strong>Devolução prevista:</strong>{" "}
                            {data(locacao.dataDevolucaoPrevista)}
                        </p>

                        <p>
                            <strong>Devolução real:</strong>{" "}
                            {data(locacao.dataDevolucaoReal)}
                        </p>

                        <p>
                            <strong>Valor total:</strong>{" "}
                            {moeda(locacao.valorTotal)}
                        </p>

                        {locacao.status === "ABERTA" && !mostrarDevolucao && (

                            <Button
                                value="Registrar devolução"
                                variant="success"
                                fullWidth={false}
                                disabled={!!erro || salvando}
                                onClick={() => {
                                    setSucesso("");
                                    setMostrarDevolucao(true);
                                }}
                            />

                        )}

                    </Card>

                    {mostrarDevolucao && locacao.status === "ABERTA" && (

                        <DevolucaoForm
                            locacao={locacao}
                            salvando={salvando}
                            onSave={devolver}
                            onCancel={() => {
                                setMostrarDevolucao(false);
                                setErro("");
                            }}
                        />

                    )}

                    <div className="row">

                        <div className="col-md-6">

                            <Card title="Cliente">

                                <p><strong>Nome:</strong> {cliente?.nome}</p>
                                <p><strong>CPF:</strong> {cliente?.cpf}</p>
                                <p><strong>CNH:</strong> {cliente?.cnh}</p>
                                <p><strong>Telefone:</strong> {cliente?.telefone}</p>

                            </Card>

                        </div>

                        <div className="col-md-6">

                            <Card title="Veículo">

                                <p><strong>Placa:</strong> {veiculo?.placa}</p>
                                <p><strong>Chassi:</strong> {veiculo?.chassi}</p>
                                <p><strong>Cor:</strong> {veiculo?.cor}</p>
                                <p><strong>Quilometragem:</strong> {veiculo?.kmRodado} km</p>

                            </Card>

                        </div>

                    </div>

                    <Card title="Contrato">

                        {contrato ? (

                            <>
                                <p><strong>Número:</strong> {contrato.numero}</p>
                                <p><strong>Emissão:</strong> {contrato.dataEmissao}</p>
                                <p><strong>Termos:</strong> {contrato.termos}</p>
                            </>

                        ) : (

                            <p>Nenhum contrato encontrado.</p>

                        )}

                    </Card>

                    <Card title="Vistorias">

                        {vistorias.length === 0 && (
                            <p>Nenhuma vistoria registrada.</p>
                        )}

                        {vistorias.map(vistoria => (

                            <div
                                key={vistoria.id}
                                className="border rounded p-3 mb-3"
                            >

                                <h5>{vistoria.tipo}</h5>

                                <p><strong>Data:</strong> {data(vistoria.data)}</p>
                                <p><strong>Quilometragem:</strong> {vistoria.km} km</p>
                                <p><strong>Combustível:</strong> {vistoria.nivelCombustivel}</p>
                                <p><strong>Observações:</strong> {vistoria.observacoes || "-"}</p>

                            </div>

                        ))}

                    </Card>

                    <Card title="Pagamentos">

                        {pagamentos.length === 0 && (
                            <p>Nenhum pagamento registrado.</p>
                        )}

                        {pagamentos.map(pagamento => (

                            <div
                                key={pagamento.id}
                                className="border rounded p-3 mb-3"
                            >

                                <p><strong>Data:</strong> {data(pagamento.data)}</p>
                                <p><strong>Valor:</strong> {moeda(pagamento.valor)}</p>
                                <p><strong>Forma:</strong> {pagamento.forma}</p>
                                <p><strong>Status:</strong> {pagamento.status}</p>

                            </div>

                        ))}

                        {!mostrarPagamento && (

                            <Button
                                value="+ Registrar pagamento"
                                variant="success"
                                fullWidth={false}
                                disabled={salvando || !!erro}
                                onClick={() => {
                                    setSucesso("");
                                    setMostrarPagamento(true);
                                }}
                            />

                        )}

                    </Card>

                    {mostrarPagamento && id && (

                        <PagamentoForm
                            locacaoId={id}
                            salvando={salvando}
                            onSave={salvarPagamento}
                            onCancel={() => {
                                setMostrarPagamento(false);
                                setErro("");
                            }}
                        />

                    )}

                    <Card title="Nota fiscal">

                        {notaFiscal ? (

                            <>
                                <p><strong>Número:</strong> {notaFiscal.numero}</p>
                                <p><strong>Série:</strong> {notaFiscal.serie}</p>
                                <p><strong>Emissão:</strong> {notaFiscal.dataEmissao}</p>
                                <p><strong>Valor:</strong> {moeda(notaFiscal.valor)}</p>
                            </>

                        ) : (

                            <>

                                <p>Nota fiscal ainda não emitida.</p>

                                {locacao.status === "FINALIZADA" ? (

                                    <Button
                                        value="Emitir nota fiscal"
                                        variant="primary"
                                        fullWidth={false}
                                        disabled={salvando || !!erro}
                                        onClick={emitirNotaFiscal}
                                    />

                                ) : (

                                    <p className="text-muted">
                                        Finalize a locação para emitir a nota fiscal.
                                    </p>

                                )}

                            </>

                        )}

                    </Card>

                </>

            )}

        </div>
    );
};