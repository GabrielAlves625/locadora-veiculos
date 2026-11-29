import { Route, Routes } from "react-router-dom";
import { HomePages } from "../pages/HomePages";
import { SobrePages } from "../pages/SobrePages";
import { MarcaList } from "../pages/marcas/MarcaList";
import { CategoriaList } from "../pages/categorias/CategoriaList";
import { ModeloList } from "../pages/modelos/ModeloList";

export const AppRouter = () => {
    return (
        <Routes>
            <Route path="/" element={<HomePages />} />
            <Route path="/sobre" element={<SobrePages />} />
            <Route path="/marcas" element={<MarcaList />} />
            <Route path="/categorias" element={<CategoriaList />} />
            <Route path="/modelos" element={<ModeloList />} />
        </Routes>
    );
};