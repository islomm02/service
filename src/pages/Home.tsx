import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { YMaps, Map, Placemark } from "react-yandex-maps";
import {
    BookX,
    Currency,
    Radar,
    Search,
    SlidersHorizontal,
} from "lucide-react";
import Footer from "../module/footer";
import ServicesCard from "../components/ServicesCard";
import ServicesCardMini from "../components/ServicesCardMini";
import type { Service, ServiceList } from "../types";
import { API } from "../hooks/getApi";

const Home = () => {
    const navigate = useNavigate();
    const mapRef = useRef<any>(null);
    const [coords, setCoords] = useState<number[]>([]);
    const [mapCenter, setMapCenter] = useState<[number, number]>([
        41.3111, 69.2797,
    ]);
    const [zoom, setZoom] = useState(12);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [filtered, setFiltered] = useState<any[]>([]);
    const [locations2, setLocations2] = useState<ServiceList[]>([]);

    const [isMobile, setIsMobile] = useState(false);
    const [showFilter, setShowFilter] = useState(false);
    const [filters, setFilters] = useState({
        rating: 0,
        sortBy: "name",
        district: "all",
    });

    //  const locations2 = [
    //   {
    //     id: 1,
    //     coords: [41.3275, 69.2817],
    //     name: "Shox Avto Servis",
    //     description: "Toshkent, Mirzo Ulug‘bek tumani, yuqori sifatli xizmat",
    //     img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKRqSGmRFa77eOL0eVzcUcgmxcGmBxC0nNmg&s",
    //     star: 4.5,
    //     comment: 18,
    //   },
    //   {
    //     id: 2,
    //     coords: [41.3121, 69.2797],
    //     name: "Benz Service",
    //     description: "Chilonzor tumani, tezkor va arzon xizmat",
    //     img: "https://downtownautonelson.com/img/service-AutoService.jpg",
    //     star: 5,
    //     comment: 25,
    //   },
    //   {
    //     id: 3,
    //     coords: [41.3155, 69.295],
    //     name: "Avto Master",
    //     description: "Yakkasaroy tumani, original ehtiyot qismlar",
    //     img: "https://www.shutterstock.com/image-photo/hand-mechanic-holding-car-service-600nw-2340377479.jpg",
    //     star: 3,
    //     comment: 9,
    //   },
    //   {
    //     id: 4,
    //     coords: [41.325, 69.265],
    //     name: "Mega Auto",
    //     description: "Shayxontohur tumani, zamonaviy servis markazi",
    //     img: "https://bosch-rivne.com/wp-content/uploads/2018/07/wordpress-auto-repair-slider.jpg",
    //     star: 4,
    //     comment: 14,
    //   },
    //   {
    //     id: 5,
    //     coords: [41.303, 69.255],
    //     name: "Test Service",
    //     description: "Olmazor tumani, avtomobil ta'mirlash xizmati",
    //     img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKGwM51CUxh2qbBD4_iRxoqZys9O2KgXQfcg&s",
    //     star: 2.5,
    //     comment: 6,
    //   },
    //   {
    //     id: 6,
    //     coords: [41.336, 69.3],
    //     name: "Tashkent Motors",
    //     description: "Yunusobod tumani, yuqori malakali ustalar",
    //     img: "https://downtownautonelson.com/img/service-AutoService.jpg",
    //     star: 5,
    //     comment: 31,
    //   },
    //   {
    //     id: 7,
    //     coords: [41.31, 69.33],
    //     name: "GM Service",
    //     description: "Mirobod tumani, Chevrolet maxsus servisi",
    //     img: "https://www.shutterstock.com/image-photo/modern-car-service-center-600nw-2146959253.jpg",
    //     star: 4.2,
    //     comment: 20,
    //   },
    //   {
    //     id: 8,
    //     coords: [41.298, 69.27],
    //     name: "Auto Line",
    //     description: "Sergeli tumani, texnik ko‘rik va ta’mirlash",
    //     img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKRqSGmRFa77eOL0eVzcUcgmxcGmBxC0nNmg&s",
    //     star: 3.8,
    //     comment: 11,
    //   },
    //   {
    //     id: 9,
    //     coords: [41.322, 69.246],
    //     name: "Premium Auto",
    //     description: "Uchtepa tumani, premium xizmat ko‘rsatish",
    //     img: "https://bosch-rivne.com/wp-content/uploads/2018/07/wordpress-auto-repair-slider.jpg",
    //     star: 4.9,
    //     comment: 40,
    //   },
    //   {
    //     id: 10,
    //     coords: [41.318, 69.288],
    //     name: "Drive Auto",
    //     description: "Chilonzor tumani, tezkor va sifatli xizmat",
    //     img: "https://downtownautonelson.com/img/service-AutoService.jpg",
    //     star: 4.1,
    //     comment: 16,
    //   },
    // ];

    const handleBalloonOpen = (placemark: any, locationId: number) => {
        setTimeout(() => {
            // Handle "Batafsil ko'rish" button
            const detailButton = document.querySelector(
                `[data-service-detail="${locationId}"]`
            );
            if (detailButton) {
                detailButton.addEventListener("click", () => {
                    window.open(`/services/${locationId}`, "_blank");
                    placemark.balloon.close();
                });
            }

            const routeButton = document.querySelector(
                `[data-service-route="${locationId}"]`
            );
            if (routeButton) {
                routeButton.addEventListener("click", () => {
                    navigate(`/services/${locationId}?autoRoute=true`);
                    placemark.balloon.close();
                });
            }
        }, 100);
    };

    useEffect(() => {
        const fetchService = async () => {
            const res = await axios.get(`${API}/api/service/`);
            console.log(res.data.data);
            setLocations2(res.data.data);
            setFiltered(res.data.data)
            // const data = [
            //     {
            //         id: 2,
            //         name: "Customer Service",
            //         description: "zor zor zor",
            //         address: "Toashkent",
            //         phone_number: "9987654321",
            //         start_time: "09:00:00",
            //         end_time: "18:00:00",
            //         working_days: [1, 2, 3, 4, 5],
            //         category: {
            //             id: 1,
            //             name: "Shina yamash",
            //             slug: "shina-yamash",
            //         },
            //         owner: "Murod",
            //         status: "enabled",
            //         is_active: true,
            //         created_at: "2025-09-11T16:46:23.648781+05:00",
            //         images: [
            //             {
            //                 id: 1,
            //                 image: "http://192.168.95.182:8000/media/service_images/2025/09/12/avto.jpg",
            //                 image_url:
            //                     "/media/service_images/2025/09/12/avto.jpg",
            //                 created_at: "2025-09-12T12:29:36.557302+05:00",
            //                 is_active: true,
            //             },
            //         ],
            //         distance: null,
            //         lat: 45.887442,
            //         lon: 64.898831,
            //         average_rating: 1.0,
            //         review_count: 1,
            //     },
            //     {
            //         id: 1,
            //         name: "string",
            //         description: "string",
            //         address: "string",
            //         phone_number: "",
            //         start_time: "09:00:00",
            //         end_time: "18:00:00",
            //         working_days: [1, 2, 3, 4, 5],
            //         category: {
            //             id: 1,
            //             name: "Shina yamash",
            //             slug: "shina-yamash",
            //         },
            //         owner: "string",
            //         status: "enabled",
            //         is_active: true,
            //         created_at: "2025-09-10T12:27:30.352836+05:00",
            //         images: [],
            //         distance: null,
            //         lat: 41.3476,
            //         lon: 69.352569,
            //         average_rating: 5.0,
            //         review_count: 1,
            //     },
            //     {
            //         id: 3,
            //         name: "Test",
            //         description: "string test",
            //         address: "string test",
            //         phone_number: "9987654321",
            //         start_time: "08:00:00",
            //         end_time: "12:59:00",
            //         working_days: [1, 2, 5, 6, 7],
            //         category: {
            //             id: 1,
            //             name: "Shina yamash",
            //             slug: "shina-yamash",
            //         },
            //         owner: "Murod",
            //         status: "enabled",
            //         is_active: true,
            //         created_at: "2025-09-11T18:04:04.367577+05:00",
            //         images: [],
            //         distance: null,
            //         lat: 45.446041,
            //         lon: 65.242951,
            //         average_rating: 0,
            //         review_count: 0,
            //     },
            // ];
            
            // setLocations2(res.data.data)
        };
        fetchService();
        // setLocations2()

        const checkMobile = () => {
            setIsMobile(window.innerWidth < 640);
        };

        checkMobile();
        window.addEventListener("resize", checkMobile);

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

        return () => {
            window.removeEventListener("resize", checkMobile);
        };
    }, []);

    useEffect(() => {
        const results = applyFilters();
        setFiltered(results);
    }, [filters]);

    const applyFilters = (searchValue: string = search) => {
        let results = locations2;

        if (searchValue.trim() !== "") {
            results = results.filter(
                (item) =>
                    item.name
                        .toLowerCase()
                        .includes(searchValue.toLowerCase()) ||
                    item.description
                        .toLowerCase()
                        .includes(searchValue.toLowerCase())
            );
        }

        if (filters.rating > 0) {
            results = results.filter(
                (item) => item.average_rating >= filters.rating
            );
        }

        if (filters.district !== "all") {
            results = results.filter((item) =>
                item.description
                    .toLowerCase()
                    .includes(filters.district.toLowerCase())
            );
        }

        results.sort((a, b) => {
            switch (filters.sortBy) {
                case "rating":
                    return b.average_rating - a.average_rating;
                case "comments":
                    return b.review_count - a.review_count;
                case "name":
                default:
                    return a.name.localeCompare(b.name);
            }
        });

        return results;
    };

    const handleSearch = (e: any) => {
        const value = e.target.value;
        setSearch(value);
        setLoading(true);

        const results = applyFilters(value);
        setFiltered(results);

        setTimeout(() => setLoading(false), 500);
    };

    const handleFilterChange = (newFilters: any) => {
        setFilters(newFilters);
        const results = applyFilters();
        setFiltered(results);
    };

    return (
        <div className="w-screen h-screen relative overflow-hidden pb-20">
            {/* Navbar */}
            <nav className="bg-none sm:bg-white/70 backdrop-blur-md flex justify-between p-0 sm:p-2 absolute top-4 sm:top-2 left-2 right-2 rounded-xl shadow-lg z-10">
                <div className="relative sm:flex sm:justify-between w-full max-w-full">
                    <div>
                        <div className="relative w-full sm:w-[300px]">
                            <input
                                onChange={(e) => handleSearch(e)}
                                value={search}
                                type="text"
                                className="w-full p-2 pl-10 pr-8 rounded-[20px] border border-gray-200 outline-none shadow-sm focus:ring-2 focus:ring-blue-400"
                                placeholder="Qidirish..."
                            />

                            {/* Clear (X) tugma */}
                            {search && (
                                <button
                                    onClick={() => {
                                        setSearch("");
                                        setFiltered(locations2);
                                    }}
                                    className="absolute right-10   top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        <Search
                            className="absolute top-3 left-3 text-gray-500"
                            size={18}
                        />
                        <button
                            onClick={() => setShowFilter(!showFilter)}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 transition-colors"
                        >
                            <SlidersHorizontal size={18} />
                        </button>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowFilter(!showFilter)}
                            className="flex hidden sm:flex border-[1px] border-black items-center gap-2 px-2 cursor-pointer rounded-xl hover:bg-gray-50 transition-colors"
                        >
                            <SlidersHorizontal /> Filterlash
                        </button>
                        <button className="flex border-[1px] hidden sm:flex border-[#b81616] bg-red-200 text-[#b81616] items-center gap-2 px-2 cursor-pointer animate-pulse rounded-xl ">
                            <Radar /> Eng yaqin servis
                        </button>
                    </div>
                </div>
            </nav>

            {/* Filter Modal */}
            {showFilter && (
                <div className="absolute top-16 left-2 right-2 bg-white rounded-xl shadow-lg border border-gray-200 z-20 p-4">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-lg">Filterlash</h3>
                        <button
                            onClick={() => setShowFilter(false)}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="space-y-4">
                        {/* Rating Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Minimal reyting
                            </label>
                            <select
                                value={filters.rating}
                                onChange={(e) =>
                                    handleFilterChange({
                                        ...filters,
                                        rating: parseFloat(e.target.value),
                                    })
                                }
                                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            >
                                <option value={0}>Barchasi</option>
                                <option value={4.5}>4.5+ yulduz</option>
                                <option value={4}>4+ yulduz</option>
                                <option value={3.5}>3.5+ yulduz</option>
                                <option value={3}>3+ yulduz</option>
                            </select>
                        </div>

                        {/* District Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tuman
                            </label>
                            <select
                                value={filters.district}
                                onChange={(e) =>
                                    handleFilterChange({
                                        ...filters,
                                        district: e.target.value,
                                    })
                                }
                                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            >
                                <option value="all">Barcha tumanlar</option>
                                <option value="chilonzor">Chilonzor</option>
                                <option value="mirzo ulug'bek">
                                    Mirzo Ulug'bek
                                </option>
                                <option value="yakkasaroy">Yakkasaroy</option>
                                <option value="shayxontohur">
                                    Shayxontohur
                                </option>
                                <option value="olmazor">Olmazor</option>
                                <option value="yunusobod">Yunusobod</option>
                                <option value="mirobod">Mirobod</option>
                                <option value="sergeli">Sergeli</option>
                                <option value="uchtepa">Uchtepa</option>
                            </select>
                        </div>

                        {/* Sort By Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Saralash
                            </label>
                            <select
                                value={filters.sortBy}
                                onChange={(e) =>
                                    handleFilterChange({
                                        ...filters,
                                        sortBy: e.target.value,
                                    })
                                }
                                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            >
                                <option value="name">Nom bo'yicha</option>
                                <option value="rating">Reyting bo'yicha</option>
                                <option value="comments">
                                    Sharhlar soni bo'yicha
                                </option>
                            </select>
                        </div>

                        {/* Reset Button */}
                        <button
                            onClick={() => {
                                const resetFilters = {
                                    rating: 0,
                                    sortBy: "name",
                                    district: "all",
                                };
                                handleFilterChange(resetFilters);
                            }}
                            className="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                            Filterni tozalash
                        </button>
                    </div>
                </div>
            )}

            {/* Search results dropdown */}
            {search && (
                <div className="bg-white max-w-[80%] max-h-[400px] mx-auto rounded-xl border border-gray-200 shadow-lg absolute top-16 left-2 right-2 z-10 overflow-hidden">
                    {loading ? (
                        <div className="p-4 flex justify-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="p-4 flex flex-col justify-center items-center text-gray-600">
                            <BookX size={24} />
                            <h2 className="mt-2">Ma'lumot topilmadi</h2>
                        </div>
                    ) : (
                        <div className="overflow-y-auto space-y-2 max-h-[400px] p-2">
                            <div className="space-y-2">
                                {filtered.map((item, idx) => (
                                    <div key={idx} className="w-full">
                                        {isMobile ? (
                                            <ServicesCardMini item={item} />
                                        ) : (
                                            <ServicesCard item={item} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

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
                                    balloonContent:
                                        "<strong>Bu yerda siz turibsiz</strong>",
                                }}
                            />
                        )}

                        {filtered.map((location: ServiceList, index) => (
                            <Placemark
                                key={index}
                                geometry={[location.lat, location.lon]}
                                options={{
                                    iconLayout: "default#image",
                                    iconImageHref: "/locations.svg",
                                    iconImageSize: [40, 40],
                                    iconImageOffset: [-20, -40],
                                }}
                                modules={[
                                    "geoObject.addon.balloon",
                                    "geoObject.addon.hint",
                                ]}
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
                        src="${
                            location.images && location.images.length > 0
                                ? location.images[0].image
                                : "https://www.shutterstock.com/image-photo/mechanic-using-wrench-while-working-600nw-2184125681.jpg"
                        }" 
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
                        ">${location.average_rating}</span>
                        <span style="
                          font-size: 13px; 
                          color: #6b7280;
                        ">(${location.review_count} ta sharh)</span>
                      </div>
                      <button 
                        data-service-detail="${location.id}" 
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
                        data-service-route="${location.id}" 
                        style="
                          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%); 
                          color: white; 
                          padding: 10px 16px; 
                          border: none; 
                          border-radius: 8px; 
                          cursor: pointer; 
                          font-size: 14px;
                          gap: 8px;
                          font-weight: 600;
                          display: flex;
                          align-items: center;
                          justify-content: center;
                          margin-top: 8px;
                          width: 100%;
                          transition: all 0.2s ease;
                          box-shadow: 0 2px 4px rgba(34, 197, 94, 0.3);
                        "
                        onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 8px rgba(34, 197, 94, 0.4)';"
                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 4px rgba(34, 197, 94, 0.3)';"
                      >
                        Marshrut yaratish
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                      </button>
                    </div>
                  `,
                                }}
                                // @ts-ignore
                                onBalloonOpen={(e) => {
                                    const placemark = e.get("target");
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
