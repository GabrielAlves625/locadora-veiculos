export interface Pagamento {
    id?: string;
    data: string;
    valor: number;
    forma: 'PIX' | 'DINHEIRO' | 'CREDITO' | 'DEBITO';
    status: 'PENDENTE' | 'PAGO' | 'CANCELADO';
    locacaoId: string;
}

export const pagamentoInicial: Pagamento = {
    data: '',
    valor: 0,
    forma: 'PIX',
    status: 'PENDENTE',
    locacaoId: ''
};