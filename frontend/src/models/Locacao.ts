export interface Locacao {
    id?: string;
    dataRetirada: string;
    dataDevolucaoPrevista: string;
    dataDevolucaoReal?: string;
    kmRetirada: number;
    kmDevolucao?: number;
    valorTotal: number;
    status: 'ABERTA' | 'FINALIZADA' | 'CANCELADA';
    clienteId: string;
    veiculoId: string;
}

export const locacaoInicial: Locacao = {
    dataRetirada: '',
    dataDevolucaoPrevista: '',
    kmRetirada: 0,
    valorTotal: 0,
    status: 'ABERTA',
    clienteId: '',
    veiculoId: ''
};