import type { Pagamento } from '../models/Pagamento';
import { ApiService } from './api';

export const pagamentoService = new ApiService<Pagamento>('pagamentos');