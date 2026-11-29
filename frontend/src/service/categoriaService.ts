import type { Categoria } from '../models/Categoria';
import { ApiService } from './api';

export const categoriaService = new ApiService<Categoria>('categorias');