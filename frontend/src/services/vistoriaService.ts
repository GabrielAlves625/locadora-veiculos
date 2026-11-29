import type { Vistoria } from '../models/Vistoria';
import { ApiService } from './api';

export const vistoriaService = new ApiService<Vistoria>('vistorias');