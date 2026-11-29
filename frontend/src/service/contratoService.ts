import type { Contrato } from '../models/Contrato';
import { ApiService } from './api';

export const contratoService = new ApiService<Contrato>('contratos');