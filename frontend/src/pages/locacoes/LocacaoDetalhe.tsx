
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

import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { veiculoService } from "../../service/veiculoService";
import { contratoService } from "../../service/contratoService";
import { vistoriaService } from "../../service/vistoriaService";
import { pagamentoService } from "../../service/pagamentoService";
import { notaFiscalService } from "../../service/notaFiscalService";
import { calcularDiarias } from "../../service/locacaoUtils";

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

            const l = await locacaoService.buscarPorId(id);

            const [c, v, contratos, vis, pag, notas] =
                await Promise.all([
                    clienteService.buscarPorId(l.clienteId),
                    veiculoService.buscarPorId(l.veiculoId),
                    contratoService.listar(),
                    vistoriaService.listar(),
                    pagamentoService.listar(),
                    notaFiscalService.listar()
                ]);

            setLocacao(l);
            setCliente(c);
            setVeiculo(v);

            setContrato(
                contratos.find(c => c.locacaoId === id)
            );

            setVistorias(
                vis.filter(v => v.locacaoId === id)
            );

            setPagamentos(
                pag.filter(p => p.locacaoId === id)
            );

            setNotaFiscal(
                notas.find(n => n.locacaoId === id)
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

        if (!id || !locacao || !veiculo?.id || salvando) return;

        const veiculoId = veiculo.id;

        setSalvando(true);
        setErro("");
        setSucesso("");

        let vistoriaId = "";
        let veiculoAtualizado = false;
        let veiculoAnterior: Veiculo | undefined;

        try {
            const atual = await locacaoService.buscarPorId(id);

            if (atual.status !== "ABERTA") {
                throw new Error("Esta locação não está aberta.");
            }

            if (!Number.isSafeInteger(vistoria.km) ||
                vistoria.km < 0 ||
                vistoria.km < atual.kmRetirada) {
                throw new Error("Quilometragem de devolução inválida.");
            }

            const retirada = new Date(atual.dataRetirada);
            const devolucao = new Date(vistoria.data);

            if (!Number.isFinite(retirada.getTime()) ||
                !Number.isFinite(devolucao.getTime()) ||
                devolucao <= retirada) {
                throw new Error("Datas da locação inválidas.");
            }

            if (devolucao > new Date()) {
                throw new Error("A devolução não pode ocorrer no futuro.");
            }

            const previstas = calcularDiarias(
                atual.dataRetirada,
                atual.dataDevolucaoPrevista
            );

            const reais = calcularDiarias(
                atual.dataRetirada,
                vistoria.data
            );

            if (previstas <= 0 || reais <= 0) {
                throw new Error("Datas da locação inválidas.");
            }

            const valorFinal = Math.round(
                (atual.valorTotal / previstas) * reais * 100
            ) / 100;

            if (!Number.isFinite(valorFinal) || valorFinal <= 0) {
                throw new Error("Valor final da locação inválido.");
            }

            veiculoAnterior = await veiculoService.buscarPorId(
                veiculoId
            );

            if (vistoria.km < veiculoAnterior.kmRodado) {
                throw new Error(
                    "A quilometragem não pode ser menor que a atual do veículo."
                );
            }

            const nova = await vistoriaService.criar({
                ...vistoria,
                locacaoId: id
            });

            vistoriaId = nova.id || "";

            if (!vistoriaId) {
                throw new Error("A vistoria não retornou um ID.");
            }

            await veiculoService.atualizar(veiculoId, {
                ...veiculoAnterior,
                kmRodado: vistoria.km
            });

            veiculoAtualizado = true;

            await locacaoService.atualizar(id, {
                ...atual,
                dataDevolucaoReal: vistoria.data,
                kmDevolucao: vistoria.km,
                valorTotal: valorFinal,
                status: "FINALIZADA"
            });

            setMostrarDevolucao(false);

            await carregar();

            setSucesso("Devolução registrada com sucesso!");

        } catch (error) {
            let mensagem = error instanceof Error
                ? error.message
                : "Erro ao registrar devolução.";

            try {
                if (veiculoAtualizado && veiculoAnterior) {
                    await veiculoService.atualizar(
                        veiculoId,
                        veiculoAnterior
                    );
                }
            } catch {
                mensagem += " Não foi possível restaurar o veículo.";
            }

            try {
                if (vistoriaId) {
                    await vistoriaService.excluir(vistoriaId);
                }
            } catch {
                mensagem += " Não foi possível remover a vistoria.";
            }

            setErro(mensagem);

        } finally {
            setSalvando(false);
        }
    };

    const salvarPagamento = async (pagamento: Pagamento) => {
        setSalvando(true);
        setErro("");
        setSucesso("");

        try {
            if (!pagamento.forma || !pagamento.status) {
                throw new Error(
                    "Selecione a forma e o status do pagamento."
                );
            }

            const novo = await pagamentoService.criar(pagamento);

            setPagamentos(lista => [...lista, novo]);
            setMostrarPagamento(false);
            setSucesso("Pagamento registrado com sucesso!");

        } catch (error) {
            setErro(error instanceof Error
                ? error.message
                : "Erro ao registrar pagamento.");

        } finally {
            setSalvando(false);
        }
    };

    const emitirNotaFiscal = async () => {
        if (!id) return;

        setSalvando(true);
        setErro("");
        setSucesso("");

        try {
            const atual = await locacaoService.buscarPorId(id);

            if (atual.status !== "FINALIZADA") {
                throw new Error(
                    "A locação precisa estar finalizada."
                );
            }

            const notas = await notaFiscalService.listar();

            if (notas.some(n => n.locacaoId === id)) {
                throw new Error(
                    "Esta locação já possui nota fiscal."
                );
            }

            const hoje = new Date();
            const ano = hoje.getFullYear();
            const mes = String(hoje.getMonth() + 1).padStart(2, "0");
            const dia = String(hoje.getDate()).padStart(2, "0");

            const nota = await notaFiscalService.criar({
                numero: `NF-${id}`,
                serie: "1",
                dataEmissao: `${ano}-${mes}-${dia}`,
                valor: atual.valorTotal,
                locacaoId: id
            });

            setNotaFiscal(nota);
            setSucesso("Nota fiscal emitida com sucesso!");

        } catch (error) {
            setErro(error instanceof Error
                ? error.message
                : "Erro ao emitir nota fiscal.");

        } finally {
            setSalvando(false);
        }
    };

    const moeda = (valor: number) =>
        valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    const data = (valor?: string) => {
        if (!valor) return "-";

        const dataFormatada = new Date(valor);

        return Number.isFinite(dataFormatada.getTime())
            ? dataFormatada.toLocaleString("pt-BR")
            : "Data inválida";
    };

    return (
        <div className="container py-3">

            <div className="d-flex justify-content-between mb-4">

                <h2>Detalhes da locação</h2>

                <Button
                    label="Voltar"
                    variant="secondary"
                    fullWidth={false}
                    disabled={salvando}
                    onClick={() => navigate("/locacoes")}
                />

            </div>

            <Alert type="danger" message={erro} />
            <Alert type="success" message={sucesso} />

            {carregando && <p>Carregando informações...</p>}

            {erro && !salvando &&
                !mostrarDevolucao && !mostrarPagamento && (
                <Button
                    label="Tentar novamente"
                    variant="secondary"
                    fullWidth={false}
                    onClick={() => void carregar()}
                />
            )}

            {!carregando && locacao && (
                <>

                    <Card title="Informações da locação">

                        <p>
                            <strong>Status:</strong> {locacao.status}
                        </p>

                        <p>
                            <strong>Retirada:</strong> {data(locacao.dataRetirada)}
                        </p>

                        <p>
                            <strong>Devolução prevista:</strong> {data(locacao.dataDevolucaoPrevista)}
                        </p>

                        <p>
                            <strong>Devolução real:</strong> {data(locacao.dataDevolucaoReal)}
                        </p>

                        <p>
                            <strong>Valor total:</strong> {moeda(locacao.valorTotal)}
                        </p>

                        {locacao.status === "ABERTA" &&
                            !mostrarDevolucao && (
                            <Button
                                label="Registrar devolução"
                                variant="success"
                                fullWidth={false}
                                disabled={salvando || !!erro || mostrarPagamento}
                                onClick={() => {
                                    setSucesso("");
                                    setMostrarDevolucao(true);
                                }}
                            />
                        )}

                    </Card>

                    {mostrarDevolucao &&
                        locacao.status === "ABERTA" && (

                        <div onChange={() => setErro("")}>

                            <DevolucaoForm
                                locacao={locacao}
                                salvando={salvando}
                                onSave={devolver}
                                onCancel={() => {
                                    setMostrarDevolucao(false);
                                    setErro("");
                                }}
                            />

                        </div>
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

                        {!vistorias.length && (
                            <p>Nenhuma vistoria registrada.</p>
                        )}

                        {vistorias.map(v => (

                            <div
                                key={v.id}
                                className="border rounded p-3 mb-3"
                            >

                                <h5>{v.tipo}</h5>

                                <p><strong>Data:</strong> {data(v.data)}</p>
                                <p><strong>Quilometragem:</strong> {v.km} km</p>
                                <p><strong>Combustível:</strong> {v.nivelCombustivel}</p>
                                <p><strong>Observações:</strong> {v.observacoes || "-"}</p>

                            </div>

                        ))}

                    </Card>

                    <Card title="Pagamentos">

                        {!pagamentos.length && (
                            <p>Nenhum pagamento registrado.</p>
                        )}

                        {pagamentos.map(p => (

                            <div
                                key={p.id}
                                className="border rounded p-3 mb-3"
                            >

                                <p><strong>Data:</strong> {data(p.data)}</p>
                                <p><strong>Valor:</strong> {moeda(p.valor)}</p>
                                <p><strong>Forma:</strong> {p.forma}</p>
                                <p><strong>Status:</strong> {p.status}</p>

                            </div>

                        ))}

                        {!mostrarPagamento && (
                            <Button
                                label="+ Registrar pagamento"
                                variant="success"
                                fullWidth={false}
                                disabled={salvando || !!erro || mostrarDevolucao}
                                onClick={() => {
                                    setSucesso("");
                                    setMostrarPagamento(true);
                                }}
                            />
                        )}

                    </Card>

                    {mostrarPagamento && id && (

                        <div onChange={() => setErro("")}>

                            <PagamentoForm
                                locacaoId={id}
                                salvando={salvando}
                                onSave={salvarPagamento}
                                onCancel={() => {
                                    setMostrarPagamento(false);
                                    setErro("");
                                }}
                            />

                        </div>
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
                                        label="Emitir nota fiscal"
                                        variant="primary"
                                        fullWidth={false}
                                        disabled={salvando || !!erro || mostrarPagamento}
                                        onClick={emitirNotaFiscal}
                                    />

                                ) : (
                                    <p>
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
