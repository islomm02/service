import { useEffect, useState } from "react";
import { YMaps, Map, Placemark } from "react-yandex-maps";
import "../index.css";
import { BookX, Box, Currency, Search } from "lucide-react";

const Home = () => {
    const [coords, setCoords] = useState([41.3111, 69.2797]);
    const [mapCenter, setMapCenter] = useState([41.3111, 69.2797]);
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const newCoords = [
                        position.coords.latitude,
                        position.coords.longitude,
                    ];
                    setCoords(newCoords);
                    setMapCenter(newCoords);
                },
                (error) => {
                    console.log("Geolocation error:", error);
                }
            );
        }
    }, []);

    return (
        <div className="w-screen h-screen relative overflow-hidden">
            {/* Navbar */}
            <nav className="bg-white/50 backdrop-blur-md flex justify-between p-2  absolute top-2 left-2 right-2 rounded-xl shadow-lg z-10">
                <div>
                    <input
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setLoading(true)
                        setTimeout(() => setLoading(false), 500)
                    }}
                    value={search}
                    type="text"
                    className="p-2 relative rounded-[20px] border-0 outline-0 flex-1"
                    placeholder="Qidirish..."
                />
                <button className="absolute top-3 right-2"><Search/></button>
                </div>
            <div className={`bg-white rounded-2xl border-[1px] border-[#ECECEC] shadow-[#8f8f8f] shadow-md top-15 right-22 left-22 absolute ${search ? "" : "hidden"} `}>
                {loading ? (
                    <div className="p-4">
                        <div className="flex justify-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                        </div>
                    </div>
                ) : !search ? "" : (
                    <div className="p-2">
                        <div className="flex flex-col justify-center items-center px-[20px]">
                            <button><BookX/></button>
                            <h2>Malumot topilmadi</h2>
                        </div>
                    </div>
                )}
            </div>
            </nav>

            {/* Map */}
            <div className="absolute top-0 bottom-0 left-0 right-0">
                <YMaps>
                    <Map
                        state={{ center: mapCenter, zoom: 12 }}
                        width="100%"
                        height="100%"
                    >
                        <Placemark
                            options={{
                                iconLayout: "default#image",
                                iconImageHref:"/location-from.png",
                                iconImageSize: [40,40],
                                iconImageOffset: [-20, -40],
                            }}
                            geometry={coords}
                        />
                    </Map>
                </YMaps>
            </div>

            {/* Footer */}
            <footer className="bg-white/50 backdrop-blur-md flex justify-between absolute bottom-1 left-1 right-1 rounded-xl shadow-lg z-10">
<button 
  id="center" 
  onClick={() => setMapCenter(coords)}
  className="absolute bg-white cursor-pointer rounded-full p-2 right-6 bottom-23 shadow-md shadow-[#4b4b4b] group"
>
  <Currency
    width={30}
    height={30}
    className="duration-300 transform group-hover:rotate-y-180"
  />
</button>
                {["Home", "Search", "Profile", "Settings"].map((label, idx) => (
                    <div
                        key={idx}
                        className="p-2 cursor-pointer flex flex-col items-center justify-center w-1/4"
                    >
                        <button className="w-10 h-10 bg-white rounded-full shadow">
                            Go
                        </button>
                        <p className="text-sm mt-1">{label}</p>
                    </div>
                ))}
            </footer>
        </div>
    );
};

export default Home;
