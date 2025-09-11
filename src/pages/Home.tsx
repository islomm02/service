import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { YMaps, Map, Placemark } from "react-yandex-maps";
import { BookX, Currency, Radar, Search, SlidersHorizontal } from "lucide-react";
import Footer from "../module/footer";

const Home = () => {
  const navigate = useNavigate();
  const mapRef = useRef<any>(null);
  const [coords, setCoords] = useState<number[]>([]);
  const [mapCenter, setMapCenter] = useState<[number, number]>([41.3111, 69.2797]);
  const [zoom, setZoom] = useState(12);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [filtered, setFiltered] = useState<any[]>([])
  const [finish, setFinish] = useState<number[] | null>(null)

 const locations2 = [
  {
    id: 1,
    coords: [41.3275, 69.2817],
    name: "Shox Avto Servis",
    description: "Toshkent, Mirzo Ulug‘bek tumani, yuqori sifatli xizmat",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKRqSGmRFa77eOL0eVzcUcgmxcGmBxC0nNmg&s",
    star: 4.5,
    comment: 18,
  },
  {
    id: 2,
    coords: [41.3121, 69.2797],
    name: "Benz Service",
    description: "Chilonzor tumani, tezkor va arzon xizmat",
    img: "https://downtownautonelson.com/img/service-AutoService.jpg",
    star: 5,
    comment: 25,
  },
  {
    id: 3,
    coords: [41.3155, 69.295],
    name: "Avto Master",
    description: "Yakkasaroy tumani, original ehtiyot qismlar",
    img: "https://www.shutterstock.com/image-photo/hand-mechanic-holding-car-service-600nw-2340377479.jpg",
    star: 3,
    comment: 9,
  },
  {
    id: 4,
    coords: [41.325, 69.265],
    name: "Mega Auto",
    description: "Shayxontohur tumani, zamonaviy servis markazi",
    img: "https://bosch-rivne.com/wp-content/uploads/2018/07/wordpress-auto-repair-slider.jpg",
    star: 4,
    comment: 14,
  },
  {
    id: 5,
    coords: [41.303, 69.255],
    name: "Test Service",
    description: "Olmazor tumani, avtomobil ta'mirlash xizmati",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKGwM51CUxh2qbBD4_iRxoqZys9O2KgXQfcg&s",
    star: 2.5,
    comment: 6,
  },
  {
    id: 6,
    coords: [41.336, 69.3],
    name: "Tashkent Motors",
    description: "Yunusobod tumani, yuqori malakali ustalar",
    img: "https://downtownautonelson.com/img/service-AutoService.jpg",
    star: 5,
    comment: 31,
  },
  {
    id: 7,
    coords: [41.31, 69.33],
    name: "GM Service",
    description: "Mirobod tumani, Chevrolet maxsus servisi",
    img: "https://www.shutterstock.com/image-photo/modern-car-service-center-600nw-2146959253.jpg",
    star: 4.2,
    comment: 20,
  },
  {
    id: 8,
    coords: [41.298, 69.27],
    name: "Auto Line",
    description: "Sergeli tumani, texnik ko‘rik va ta’mirlash",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKRqSGmRFa77eOL0eVzcUcgmxcGmBxC0nNmg&s",
    star: 3.8,
    comment: 11,
  },
  {
    id: 9,
    coords: [41.322, 69.246],
    name: "Premium Auto",
    description: "Uchtepa tumani, premium xizmat ko‘rsatish",
    img: "https://bosch-rivne.com/wp-content/uploads/2018/07/wordpress-auto-repair-slider.jpg",
    star: 4.9,
    comment: 40,
  },
  {
    id: 10,
    coords: [41.318, 69.288],
    name: "Drive Auto",
    description: "Chilonzor tumani, tezkor va sifatli xizmat",
    img: "https://downtownautonelson.com/img/service-AutoService.jpg",
    star: 4.1,
    comment: 16,
  },
];

  // Handle balloon open events to attach click handlers
  const handleBalloonOpen = (placemark: any, locationId: number) => {
    setTimeout(() => {
      const button = document.querySelector(`[data-service-id="${locationId}"]`);
      if (button) {
        button.addEventListener('click', () => {
          window.open(`/services/${locationId}`, '_blank');
          placemark.balloon.close();
        });
      }
    }, 100);
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCoords: [number, number] = [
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
      <nav className="bg-white/70 backdrop-blur-md flex justify-between p-2 absolute top-2 left-2 right-2 rounded-xl shadow-lg z-10">
        <div className="relative flex justify-between w-full max-w-full">
         <div>
           <input
            onChange={(e) => {
              setSearch(e.target.value);
              setLoading(true);
              setTimeout(() => setLoading(false), 500);
            }}
            value={search}
            type="text"
            className="w-[300px] p-2 pl-10 rounded-[20px] border border-gray-200 outline-none shadow-sm focus:ring-2 focus:ring-blue-400"
            placeholder="Qidirish..."
          />
          <Search className="absolute top-2.5 left-3 text-gray-500" size={18} />
         </div>
          <div className="flex gap-2">
            <button className="flex border-[1px] border-black  items-center  gap-2 px-2 cursor-pointer  rounded-xl "><SlidersHorizontal/> Filterlash</button>
            <button className="flex border-[1px] border-[#b81616] bg-red-200 text-[#b81616] items-center  gap-2 px-2 cursor-pointer animate-pulse rounded-xl "><Radar/> Eng yaqin servis</button>
          </div>
        </div>
      </nav>

      {/* Search results dropdown */}
      <div
        className={`bg-white max-w-[80%] mx-auto rounded-xl border border-gray-200 shadow-md absolute top-17 left-2 right-2 z-10 ${
          search ? "" : "hidden"
        }`}
      >
        {loading ? (
          <div className="p-4 flex justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
          </div>
        ) : !search ? null : (
          <div className="p-4 flex flex-col justify-center items-center text-gray-600">
            <BookX size={24} />
            <h2 className="mt-2">Ma'lumot topilmadi</h2>
          </div>
        )}
      </div>

      {/* Map */}
      <div className="absolute top-0 bottom-0 left-0 right-0">
        <YMaps>
          <Map
          // @ts-ignore
            instanceRef={mapRef}
            state={{
              center: mapCenter,
              zoom: zoom,
              behaviors: ["default", "scrollZoom"],
            }}
            width="100%"
            height="100%"
          >
            {/* My Location */}
            {coords.length > 0 && (
              <Placemark
                options={{
                  iconLayout: "default#image",
                  iconImageHref: "/location-from.svg",
                  iconImageSize: [40, 40],
                  iconImageOffset: [-20, -40],
                }}
                geometry={coords}
                properties={{
                  hintContent: "Sizning joylashuvingiz",
                  balloonContent: "<strong>Bu yerda siz turibsiz</strong>",
                }}
              />
            )}

            
            {locations2.map((location, index) => (
              <Placemark
                key={index}
                geometry={location.coords}
                options={{
                  iconLayout: "default#image",
                  iconImageHref: "/locations.svg",
                  iconImageSize: [40, 40],
                  iconImageOffset: [-20, -40],
                }}
                modules={["geoObject.addon.balloon", "geoObject.addon.hint"]}
                properties={{
                  hintContent: location.name,
                  balloonContent: `
                    <div style="
                      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                      padding:  16px; 
                      max-width: 280px; 
                      background: white;
                      border-radius: 12px;
                      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    ">
                      <img 
                        src="${location.img}" 
                        alt="${location.name}" 
                        style="
                          width: 100%; 
                          height: 140px; 
                          object-fit: cover; 
                          border-radius: 10px; 
                          margin-bottom: 12px;
                          border: 1px solid #e5e7eb;
                        " 
                      />
                      <h3 style="
                        margin: 0 0 8px 0; 
                        font-size: 18px; 
                        color: #1f2937; 
                        font-weight: 700;
                        line-height: 1.3;
                      ">
                        ${location.name}
                      </h3>
                      <p style="
                        margin: 0 0 10px 0; 
                        font-size: 14px; 
                        color: #6b7280; 
                        line-height: 1.4;
                      ">
                        ${location.description}
                      </p>
                      <div style="
                        display: flex; 
                        align-items: center; 
                        margin-bottom: 12px;
                        padding: 6px 0;
                      ">
                        <span style="
                          font-size: 16px; 
                          color: #f59e0b;
                          margin-right: 4px;
                        ">⭐</span>
                        <span style="
                          font-size: 14px; 
                          color: #374151;
                          font-weight: 600;
                          margin-right: 6px;
                        ">${location.star}</span>
                        <span style="
                          font-size: 13px; 
                          color: #6b7280;
                        ">(${location.comment} ta sharh)</span>
                      </div>
                      <button 
                        data-service-id="${location.id}" 
                        style="
                          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); 
                          color: white; 
                          padding: 10px 16px; 
                          border: none; 
                          border-radius: 8px; 
                          cursor: pointer; 
                          font-size: 14px;
                          font-weight: 600;
                          margin-top: 4px;
                          width: 100%;
                          transition: all 0.2s ease;
                          box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
                        "
                        onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 8px rgba(59, 130, 246, 0.4)';"
                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 4px rgba(59, 130, 246, 0.3)';"
                      >
                        Batafsil ko'rish →
                      </button>
                      <button 
                        data-service-id="${location.id}" 
                        style="
                          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); 
                          color: white; 
                          padding: 10px 16px; 
                          border: none; 
                          border-radius: 8px; 
                          cursor: pointer; 
                          font-size: 14px;
                          gap:10px;
                          font-weight: 600;
                          display:flex;
                          align-items:center;
                          justify-content:center;
                          margin-top: 4px;
                          width: 100%;
                          transition: all 0.2s ease;
                          box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
                        "
                        onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 8px rgba(59, 130, 246, 0.4)';"
                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 4px rgba(59, 130, 246, 0.3)';"
                      >
                      Marshrut 
                      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-navigation-icon lucide-navigation"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                      </button>
                    </div>
                  `,
                }}
                // @ts-ignore
                onBalloonOpen={(e) => {
                  const placemark = e.get('target');
                  handleBalloonOpen(placemark, location.id);
                }}
              />
            ))}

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
                const newCoords: [number, number] = [
                  position.coords.latitude,
                  position.coords.longitude,
                ];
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
        className="absolute bg-white cursor-pointer rounded-full p-3 right-6 bottom-24 shadow-md shadow-[#4b4b4b] group z-10 hover:shadow-lg"
      >
        <Currency
          width={28}
          height={28}
          className="duration-300 transform group-hover:rotate-180"
        />
      </button>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;
