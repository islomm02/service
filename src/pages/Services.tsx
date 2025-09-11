import { useEffect, useState } from "react";
import Footer from "../module/footer";
import { Search } from "lucide-react";

import ServicesCard from "../components/ServicesCard";
import { data } from "../hooks/array";
import type { ServiceType } from "../types";

const Services = () => {
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const [filtered, setFiltered] = useState<ServiceType[]>([]);

    useEffect(() => {
        setFiltered(data);
    }, []);

    const handleSearch = (e: any) => {
        const searchValue = e.target.value;
        setSearch(searchValue);
        setLoading(true);
        
        if (searchValue === "") {
            setFiltered(data);
        } else {
            setFiltered(data.filter(item => 
                item.name.toLowerCase().includes(searchValue.toLowerCase())
            ));
        }
        
        setTimeout(() => setLoading(false), 500);
    };

    return (
        <div className="min-h-screen  bg-[#efefef] pb-1">
            <div className="p-4 ">
                <div className="border-b-[1px] border-[#ECECEC] ">
                    {/* <input
  type="text"
  placeholder="Qidirish..."
  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm
             focus:border-gray-500 focus:ring-2 focus:ring-[#e1e1e1] focus:outline-none transition"
/> */}

                    <input
                        onChange={(e) => handleSearch(e)}
                        value={search}
                        type="text"
                        className="p-2 pl-4 bg-[#ffffff] w-full relative rounded-[20px] border-0 outline-0 flex-1"
                        placeholder="Qidirish..."
                    />
                    <button className="absolute top-5.5  right-6.5">
                        <Search />
                    </button>
                </div>

                <div className="bg-[#eee] space-y-2 overflow-y-auto p-2 mt-[10px]  max-h-[calc(100vh-140px)]">
                    {loading ? <div className="flex justify-center items-center">
                      <h1 >Loading...</h1>
                    </div> : filtered.length > 0 ?  filtered.map((item) => (
                        <ServicesCard key={item.id} item={item} />
                    )) : <div className="flex justify-center items-center" ><h1>Ma'lumot topilmadi</h1></div> }
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Services;
