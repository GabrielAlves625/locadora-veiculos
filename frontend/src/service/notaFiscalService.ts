import type { NotaFiscal } from '../models/NotaFiscal';
import { ApiService } from './api';

export const notaFiscalService = new ApiService<NotaFiscal>('notasFiscais');