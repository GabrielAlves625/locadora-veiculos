import type { Modelo } from '../models/Modelo';
import { ApiService } from './api';

export const modeloService = new ApiService<Modelo>('modelos');