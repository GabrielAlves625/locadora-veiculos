import type { Locacao } from '../models/Locacao';
import { ApiService } from './api';

export const locacaoService = new ApiService<Locacao>('locacoes');