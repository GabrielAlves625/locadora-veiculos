const API_BASE_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:3001';

export class ApiService<T extends { id?: string }> {

    private recurso: string;

    constructor(recurso: string) {
        this.recurso = recurso;
    }

    private async request<R>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<R> {

        const url = `${API_BASE_URL}/${this.recurso}${endpoint}`;

        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.status}`);
        }

        if (response.status === 204) {
            return undefined as R;
        }

        return await response.json();
    }

    async listar(): Promise<T[]> {
        return this.request<T[]>('');
    }

    async buscarPorId(id: string): Promise<T> {
        return this.request<T>(`/${id}`);
    }

    async criar(objeto: T): Promise<T> {
        const dados = { ...objeto };
        delete dados.id;

        return this.request<T>('', {
            method: 'POST',
            body: JSON.stringify(dados)
        });
    }

    async atualizar(id: string, objeto: T): Promise<T> {
        const dados = { ...objeto };
        delete dados.id;

        return this.request<T>(`/${id}`, {
            method: 'PUT',
            body: JSON.stringify(dados)
        });
    }

    async excluir(id: string): Promise<void> {
        await this.request<void>(`/${id}`, {
            method: 'DELETE'
        });
    }
}