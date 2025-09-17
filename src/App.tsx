import { Route, Routes } from "react-router-dom"
import { RoutesList } from "./hooks/paths"
import { Toaster } from "sonner"
import "./index.css"
import { CartProvider } from "./contexts/CartContext"

const App = () => {
  return (
    <CartProvider>
      <Routes>
        {RoutesList.map((item) => (
          <Route key={item.id} path={item.path} element={item.element} />
        ))}      
      </Routes>
      <Toaster 
        position="top-right" 
        richColors 
        theme="light"
        closeButton
      />
    </CartProvider>
  )
}

export default App