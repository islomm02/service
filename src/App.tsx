import { Route, Routes } from "react-router-dom"
import { RoutesList } from "./hooks/paths"
import {Toaster} from "react-hot-toast"
import { LanguageProvider } from "./contexts/LanguageContext"
import "./index.css"


const App = () => {
  return (
   <LanguageProvider>
   <Routes>
      {RoutesList.map((item) => (
        <Route key={item.id} path={item.path} element={item.element} />
        ))}
   </Routes>
          <Toaster  position="top-right" reverseOrder={false} />
   </LanguageProvider>
  )
}

export default App