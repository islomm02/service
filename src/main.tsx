import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import { CookiesProvider } from "react-cookie";
import { CartProvider } from "@/contexts/CartContext";

createRoot(document.getElementById("root")!).render(
    <CookiesProvider>
    <BrowserRouter>
        <CartProvider>
            <App />
        </CartProvider>
    </BrowserRouter>
    </CookiesProvider>
);
