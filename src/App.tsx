import { Route, Routes } from "react-router-dom"
import { RoutesList } from "./hooks/paths"
import "./index.css"


const App = () => {
  return (
   <Routes>
      {RoutesList.map((item) => (
        <Route key={item.id} path={item.path} element={item.element} />
        ))}      
   </Routes>
  )
}

export default App