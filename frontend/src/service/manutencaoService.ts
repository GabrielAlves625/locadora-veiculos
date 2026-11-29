import type { Manutencao } from '../models/Manutencao';
import { ApiService } from './api';

export const manutencaoService = new ApiService<Manutencao>('manutencoes');