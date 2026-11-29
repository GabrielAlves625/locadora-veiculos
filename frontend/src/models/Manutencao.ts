export interface Manutencao {
    id?: string;
    data: string;
    descricao: string;
    valor: number;
    veiculoId: string;
    status: 'EM_ANDAMENTO' | 'CONCLUIDA';
}

export const manutencaoInicial: Manutencao = {
    data: '',
    descricao: '',
    valor: 0,
    veiculoId: '',
    status: 'EM_ANDAMENTO'
};