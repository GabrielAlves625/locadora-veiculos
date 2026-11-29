import { Route, Routes } from "react-router-dom";
import { HomePages } from "../pages/HomePages";
import { SobrePages } from "../pages/SobrePages";
import { MarcaList } from "../pages/marcas/MarcaList";
import { CategoriaList } from "../pages/categorias/CategoriaList";
import { ModeloList } from "../pages/modelos/ModeloList";
import { VeiculoList } from "../pages/veiculos/VeiculoList";
import { ClienteList } from "../pages/clientes/ClienteList";
import { ManutencaoList } from "../pages/manutencoes/ManutencaoList";
import { LocacaoList } from "../pages/locacoes/LocacaoList";
import { LocacaoDetalhe } from "../pages/locacoes/LocacaoDetalhe";

export const AppRouter = () => {
    return (
        <Routes>
            <Route path="/" element={<HomePages />} />
            <Route path="/sobre" element={<SobrePages />} />
            <Route path="/marcas" element={<MarcaList />} />
            <Route path="/categorias" element={<CategoriaList />} />
            <Route path="/modelos" element={<ModeloList />} />
            <Route path="/veiculos" element={<VeiculoList />} />
            <Route path="/clientes" element={<ClienteList />} />
            <Route path="/manutencoes" element={<ManutencaoList />} />
            <Route path="/locacoes" element={<LocacaoList />} />
            <Route path="/locacoes/:id" element={<LocacaoDetalhe />} />
        </Routes>
    );
};