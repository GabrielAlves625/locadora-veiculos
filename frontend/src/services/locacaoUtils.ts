export const calcularDiarias = (
    retirada: string,
    devolucao: string
): number => {

    const inicio = new Date(retirada).getTime();
    const fim = new Date(devolucao).getTime();

    if (!Number.isFinite(inicio) || !Number.isFinite(fim)) {
        return 0;
    }

    if (fim <= inicio) {
        return 0;
    }

    const diferenca = fim - inicio;

    const milissegundosPorDia = 1000 * 60 * 60 * 24;

    return Math.ceil(diferenca / milissegundosPorDia);
};

export const calcularValorLocacao = (
    retirada: string,
    devolucao: string,
    valorDiaria: number
): number => {

    return calcularDiarias(retirada, devolucao) * valorDiaria;
};