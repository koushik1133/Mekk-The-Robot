import { useState } from 'react'
import { BrowserRouter, Route, Routes} from 'react-router-dom'
import Home from "./components/Home"
import Interaction from "./components/Interaction"
import Login from "./components/Login"

function App() {

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route index element={<Home />} />
          <Route path='/home' element={<Home />} />
          <Route path='/interaction' element={<Interaction />} />
          <Route path='/login' element={<Login/>} />
        </Routes>
      </BrowserRouter>
    </>
  )
}
export default App;
