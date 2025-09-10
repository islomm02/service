

import { useState } from "react";
import Footer from "../module/footer";
import {  Search } from "lucide-react";

import ServicesCard from "../components/ServicesCard";

const Services = () => {

  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)

  const data = [
    {id: 1, comment: 5, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKRqSGmRFa77eOL0eVzcUcgmxcGmBxC0nNmg&s", name: "Test Service", star: 4.5},
    {id: 2, comment: 5, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKGwM51CUxh2qbBD4_iRxoqZys9O2KgXQfcg&s", name: "Shox avto servis", star: 5},
    {id: 3, comment: 5, img: "https://www.shutterstock.com/image-photo/hand-mechanic-holding-car-service-600nw-2340377479.jpg", name: "Abu servis", star: 2},
    {id: 4, comment: 5, img: "https://bosch-rivne.com/wp-content/uploads/2018/07/wordpress-auto-repair-slider.jpg", name: "Test Service", star: 0},
    {id: 5, comment: 5, img: "https://downtownautonelson.com/img/service-AutoService.jpg", name: "Benz service", star: 3},
  ]

  return (
    <div className="min-h-screen bg-[#efefef] pb-1">
      <div className="p-4">
         <div className="border-b-[1px] border-[#ECECEC] ">
                   <input
  type="text"
  placeholder="Qidirish..."
  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm
             focus:border-gray-500 focus:ring-2 focus:ring-[#e1e1e1] focus:outline-none transition"
/>

                    {/* <input
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setLoading(true)
                        setTimeout(() => setLoading(false), 500)
                    }}
                    value={search}
                    type="text"
                    className="p-2 pl-4 bg-white w-full relative rounded-[20px] border-0 outline-0 flex-1"
                    placeholder="Qidirish..."
                /> */}
                <button className="absolute top-5.5  right-6.5"><Search/></button>
                </div>

                <div className="bg-[#eee] space-y-2 overflow-y-auto p-2 mt-[10px]  max-h-[calc(100vh-140px)]">
                    {data.map((item) => (<ServicesCard item={item} />))}
                    
                </div>
      </div>
      <Footer />
      
    </div>
  )
}

export default Services