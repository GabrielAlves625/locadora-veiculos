import type { Marca } from '../models/Marca';
import { ApiService } from './api';

export const marcaService = new ApiService<Marca>('marcas');