import type { Cliente } from '../models/Cliente';
import { ApiService } from './api';

export const clienteService = new ApiService<Cliente>('clientes');