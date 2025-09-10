

import { useState } from "react";
import Footer from "../module/footer";
import { Search } from "lucide-react";

const Services = () => {

  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)
  return (
    <div className="min-h-screen bg-[#efefef] pb-20">
      <div className="p-4">
         <div>
                    <input
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setLoading(true)
                        setTimeout(() => setLoading(false), 500)
                    }}
                    value={search}
                    type="text"
                    className="p-2 pl-4 bg-white w-full relative rounded-[20px] border-0 outline-0 flex-1"
                    placeholder="Qidirish..."
                />
                <button className="absolute top-5.5  right-6.5"><Search/></button>
                </div>

                <div className="bg-[#eee] p-2 ">
                    <div className="flex items-center gap-[20px]">
                      <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6x5nM5T2YzwB-nFX64UVA5ZArGU6w_p4olg&s" alt="Service_img" className="rounded-full border-[1px] border-[#ECECEC] w-15  h-15" />
                      <p className="font-semibold">Service Name</p>
                    </div>
                </div>
      </div>
      <Footer />
      
    </div>
  )
}

export default Services