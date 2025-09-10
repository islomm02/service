import { useEffect, useRef, useState } from "react";
import { YMaps, Map, Placemark } from "react-yandex-maps";
import "../index.css";
import { BookX,  Currency, Search, Settings2 } from "lucide-react";
import Footer from "../module/footer";

const Home = () => {
    const [coords, setCoords] = useState<number[]>([]);
    const [mapCenter, setMapCenter] = useState([41.3111, 69.2797]);
    const [zoom, setZoom] = useState(12);
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)
    const mapRef = useRef(null);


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
        <div className="w-screen h-screen relative overflow-hidden pb-20">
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
                <button className="absolute top-4 right-2"><Search/></button>
                </div>
            <div className={`bg-white rounded-2xl border-[1px] border-[#ECECEC] shadow-[#8f8f8f] z-50 shadow-md top-15 right-22 left-22 absolute ${search ? "" : "hidden"} `}>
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
                    // @ts-ignore
                        instanceRef={mapRef}
                        state={{ 
                            center: mapCenter, 
                            zoom: zoom,
                            behaviors: ['default', 'scrollZoom']
                        }}
                        options={{
                            duration: 1000
                        }}
                        width="100%"
                        height="100%"
                    >
                        {coords.length > 0 && (
                            <Placemark
                                options={{
                                    iconLayout: "default#image",
                                    iconImageHref:"/location-from.svg",
                                    iconImageSize: [40,40],
                                    iconImageOffset: [-20, -40],
                                }}
                                geometry={coords}
                            />
                        )}
                    </Map>
                </YMaps>
            </div>

            {/* Center Location Button */}
           <button 
  id="center" 
  onClick={() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCoords = [
            position.coords.latitude,
            position.coords.longitude,
          ];

          // smooth animatsiya
          if (mapRef.current) {
            // @ts-ignore
            mapRef.current.panTo(newCoords, {
              flying: true,
              duration: 2000
            }).then(() => {
              // @ts-ignore
              mapRef.current.setZoom(16, {
                duration: 1000
              });
            });
          }


          setCoords(newCoords);
          setMapCenter(newCoords);
          setZoom(16);
        },
        (error) => {
          console.log("Geolocation error:", error);
        }
      );
    }
  }}
  className="absolute bg-white cursor-pointer rounded-full p-2 right-6 bottom-24 shadow-md shadow-[#4b4b4b] group z-10"
>
  <Currency
    width={30}
    height={30}
    className="duration-300 transform group-hover:rotate-y-180"
  />
</button>


            <Footer />
        </div>
    );
};

export default Home;
