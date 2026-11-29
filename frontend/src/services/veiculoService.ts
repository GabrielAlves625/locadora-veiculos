import type { Veiculo } from '../models/Veiculo';
import { ApiService } from './api';

export const veiculoService = new ApiService<Veiculo>('veiculos');