import { Route, Routes } from "react-router-dom";
import { HomePages } from "../pages/HomePages";
import { SobrePages } from "../pages/SobrePages";
import { MarcaList } from "../pages/marcas/MarcaList";

export const AppRouter = () => {
    return (
        <Routes>
            <Route path="/" element={<HomePages />} />
            <Route path="/sobre" element={<SobrePages />} />
            <Route path="/marcas" element={<MarcaList />} />
        </Routes>
    );
};