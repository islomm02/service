import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { YMaps, Map, Placemark } from "react-yandex-maps";
import {
    BookX,
    Radar,
    Search,
    SlidersHorizontal,
    X,
    MapPin,
    Star,
} from "lucide-react";
import Footer from "../module/footer";
import ServicesCard from "../components/ServicesCard";
import ServicesCardMini from "../components/ServicesCardMini";
import type {  ServiceList } from "../types";
import { API, YANDEX_API } from "../hooks/getApi";

const Home = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useLanguage();
    const mapRef = useRef<any>(null);
    const [coords, setCoords] = useState<number[]>([]);
    const [mapCenter, setMapCenter] = useState<[number, number]>([
        41.3111, 69.2797,
    ]);
    const [zoom, setZoom] = useState(12);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [filtered, setFiltered] = useState<(ServiceList & { calculatedDistance?: number | null })[]>([]);
    const [locations2, setLocations2] = useState<(ServiceList & { calculatedDistance?: number | null })[]>([]);
    const [allServices, setAllServices] = useState<(ServiceList & { calculatedDistance?: number | null })[]>([]);
    const [_shopData, _setShopData] = useState<(ServiceList & { calculatedDistance?: number | null })[]>([]);

    // New states for enhanced functionality
    const [activeFilter, setActiveFilter] = useState<'all' | 'services' | 'shop'>('all');
    const [nearestItems, setNearestItems] = useState<(ServiceList & { calculatedDistance?: number | null })[]>([]);
    const [showNearestList, setShowNearestList] = useState(false);
    const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
    const [showRadarAnimation, setShowRadarAnimation] = useState(false);

    const [isMobile, setIsMobile] = useState(false);
    const [showFilter, setShowFilter] = useState(false);
    const [filters, setFilters] = useState({
        rating: 0,
        sortBy: "name",
        service: "all",
    });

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



    // Distance calculation function
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // Distance in kilometers
    };

    useEffect(() => {
        const fetchService = async () => {
            const res = await axios.get(`${API}/api/service/`);
            console.log(res.data.data);

            // Add distance calculation if user location is available
            const servicesWithDistance = res.data.data.map((service: ServiceList) => ({
                ...service,
                calculatedDistance: userLocation ?
                    calculateDistance(userLocation[0], userLocation[1], service.lat, service.lon) : null
            }));

            setLocations2(servicesWithDistance);
            setAllServices(servicesWithDistance);
            setFiltered(servicesWithDistance)
           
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
                    setUserLocation(newCoords);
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

    // Handle navigation state from Services page
    useEffect(() => {
        if (location.state?.nearestServices && location.state?.userLocation) {
            const { nearestServices, userLocation: navUserLocation } = location.state;
            setFiltered(nearestServices);
            setUserLocation(navUserLocation);
            setMapCenter([navUserLocation.lat, navUserLocation.lon]);
            setCoords([navUserLocation.lat, navUserLocation.lon]);

            // Show radar animation
            setShowRadarAnimation(true);
            setTimeout(() => {
                setShowRadarAnimation(false);
            }, 3000); // Show for 3 seconds

            // Clear the navigation state
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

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

        if (filters.service !== "all") {
            results = results.filter((item) =>
                item.category?.name
                    .toLowerCase()
                    .includes(filters.service.toLowerCase()) ||
                item.name
                    .toLowerCase()
                    .includes(filters.service.toLowerCase()) ||
                item.description
                    .toLowerCase()
                    .includes(filters.service.toLowerCase())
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


    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearch(value);
        setLoading(true);


        const results = applyFilters(value);
        setFiltered(results);

        setTimeout(() => setLoading(false), 500);
    };

    const handleSearchSubmit = (searchTerm: string) => {
        setSearch(searchTerm);
        const results = applyFilters(searchTerm);
        setFiltered(results);
    };

    const handleFilterChange = (filterType: 'all' | 'services' | 'shop') => {
        setActiveFilter(filterType);
        let filteredData: (ServiceList & { calculatedDistance?: number | null })[] = [];

        switch (filterType) {
            case 'services':
                filteredData = allServices;
                break;
            case 'shop':
                // For demo purposes, using a subset of services as shop data
                filteredData = allServices.slice(0, 5);
                break;
            default:
                filteredData = allServices;
        }

        setFiltered(filteredData);

        // Show nearest items if Services or Shop is selected
        if (filterType !== 'all' && userLocation) {
            const itemsWithDistance = filteredData
                .map(item => ({
                    ...item,
                    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], item.lat, item.lon)
                }))
                .sort((a, b) => (a.calculatedDistance || 0) - (b.calculatedDistance || 0))
                .slice(0, 10);

            setNearestItems(itemsWithDistance);
            setShowNearestList(true);
        } else {
            setShowNearestList(false);
        }
    };

    const handleOldFilterChange = (newFilters: typeof filters) => {
        setFilters(newFilters);
        const results = applyFilters();
        setFiltered(results);
    };

    return (
        <div className="w-screen h-screen relative overflow-hidden pb-20">
            {/* Search Bar */}
            <div className="absolute top-4 left-2 right-2 z-20">
                <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-lg p-3">
                    <div className="relative w-full">
                        <input
                            onChange={handleSearch}
                            value={search}
                            type="text"
                            className="w-full p-3 pl-10 pr-12 rounded-lg border border-gray-200 outline-none shadow-sm focus:ring-2 focus:ring-blue-400"
                            placeholder={t('common.search')}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    handleSearchSubmit(search);
                                }
                            }}
                        />
                        <Search className="absolute top-3.5 left-3 text-gray-500" size={18} />

                        {search && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setFiltered(allServices);
                                }}
                                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                            >
                                <X size={18} />
                            </button>
                        )}
                    </div>


                    {/* Filter Tabs */}
                    <div className="flex gap-2 mt-3">
                        <button
                            onClick={() => handleFilterChange('all')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                                activeFilter === 'all'
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            {t('common.all')}
                        </button>
                        <button
                            onClick={() => handleFilterChange('services')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                                activeFilter === 'services'
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            {t('common.services')}
                        </button>
                        <button
                            disabled
                            className="px-4 py-2 rounded-full text-sm font-medium bg-gray-200 text-gray-400 cursor-not-allowed relative"
                        >
                            {t('common.shops')}
                            <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs px-1 py-0.5 rounded-full">
                                {t('home.comingSoon')}
                            </span>
                        </button>
                        <button
                            onClick={() => setShowFilter(!showFilter)}
                            className="px-3 py-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                            <SlidersHorizontal size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Legacy Navbar - Hidden */}
            <nav className="hidden bg-none sm:bg-white/70 backdrop-blur-md flex justify-between p-0 sm:p-2 absolute top-4 sm:top-2 left-2 right-2 rounded-xl shadow-lg z-10">
                <div className="relative sm:flex sm:justify-between w-full max-w-full">
                    <div>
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
                </div>
            </nav>

            {/* Filter Modal */}
            {showFilter && (
                <div className="absolute top-36 left-2 right-2 bg-white rounded-xl shadow-lg border border-gray-200 z-30 p-4">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-lg">{t('common.filter')}</h3>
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
                                {t('services.minRating')}
                            </label>
                            <select
                                value={filters.rating}
                                onChange={(e) =>
                                    handleOldFilterChange({
                                        ...filters,
                                        rating: parseFloat(e.target.value),
                                    })
                                }
                                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            >
                                <option value={0}>{t('services.allRatings')}</option>
                                <option value={4.5}>4.5+ yulduz</option>
                                <option value={4}>4+ yulduz</option>
                                <option value={3.5}>3.5+ yulduz</option>
                                <option value={3}>3+ yulduz</option>
                            </select>
                        </div>

                        {/* Service Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('services.serviceType')}
                            </label>
                            <select
                                value={filters.service}
                                onChange={(e) =>
                                    handleOldFilterChange({
                                        ...filters,
                                        service: e.target.value,
                                    })
                                }
                                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            >
                                <option value="all">{t('services.allTypes')}</option>
                                <option value="avtomobil ta'mirlash">Avtomobil ta'mirlash</option>
                                <option value="shina">Shina yamash va almashtirish</option>
                                <option value="yuvish">Avtomobil yuvish</option>
                                <option value="texnik ko'rik">Texnik ko'rik</option>
                                <option value="dvigatel">Dvigatel ta'mirlash</option>
                                <option value="konditsioner">Konditsioner ta'mirlash</option>
                                <option value="bo'yoq">Bo'yoq ishlari</option>
                            </select>
                        </div>

                        {/* Sort By Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('services.sortBy')}
                            </label>
                            <select
                                value={filters.sortBy}
                                onChange={(e) =>
                                    handleOldFilterChange({
                                        ...filters,
                                        sortBy: e.target.value,
                                    })
                                }
                                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            >
                                <option value="name">{t('services.byName')}</option>
                                <option value="rating">{t('services.byRating')}</option>
                                <option value="comments">
                                    {t('services.byComments')}
                                </option>
                            </select>
                        </div>

                        {/* Reset Button */}
                        <button
                            onClick={() => {
                                const resetFilters = {
                                    rating: 0,
                                    sortBy: "name",
                                    service: "all",
                                };
                                handleOldFilterChange(resetFilters);
                            }}
                            className="w-full mt-3 py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                            {t('services.clearFilter')}
                        </button>
                    </div>
                </div>
            )}

            {/* Search results dropdown */}
            {search && (
                <div className="bg-white max-w-[80%] max-h-[400px] mx-auto rounded-xl border border-gray-200 shadow-lg absolute top-36 left-2 right-2 z-10 overflow-hidden">
                    {loading ? (
                        <div className="p-4 flex justify-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="p-4 flex flex-col justify-center items-center text-gray-600">
                            <BookX size={24} />
                            <h2 className="mt-2">{t('common.noData')}</h2>
                        </div>
                    ) : (
                        <div className="overflow-y-auto z-50 space-y-2 max-h-[400px] p-2">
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

            {/* Nearest Items List */}
            {showNearestList && nearestItems.length > 0 && (
                <div className="absolute bottom-20 left-0 right-0 z-30">
                    <div className="bg-white/95 backdrop-blur-md mx-2 rounded-t-xl shadow-lg max-h-64 overflow-hidden">
                        <div className="p-4 border-b border-gray-100">
                            <div className="flex justify-between items-center">
                                <h3 className="font-semibold text-lg">
                                    {t('home.nearest')} {activeFilter === 'services' ? t('common.services').toLowerCase() : t('common.shops').toLowerCase()}
                                </h3>
                                <button
                                    onClick={() => setShowNearestList(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>
                        <div className="overflow-y-auto max-h-48">
                            {nearestItems.map((item, _index) => (
                                <div
                                    key={item.id}
                                    onClick={() => navigate(`/services/${item.id}`)}
                                    className="p-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                            <MapPin size={20} className="text-blue-600" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium text-gray-900 truncate">{item.name}</h4>
                                            <p className="text-sm text-gray-600 truncate">{item.address}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Star size={14} className="text-yellow-500" />
                                                <span className="text-sm text-gray-700">{item.average_rating}</span>
                                                <span className="text-xs text-gray-500">
                                                    
                                                    {item.calculatedDistance ? `${item.calculatedDistance.toFixed(1)} km` : ''}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Radar Animation Overlay */}
            {showRadarAnimation && userLocation && (
                <div className="absolute top-0 bottom-0 left-0 right-0 z-40 pointer-events-none">
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="relative">
                            {/* Radar circles */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-32 h-32 border-2 border-red-500 rounded-full animate-ping opacity-75"></div>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-48 h-48 border-2 border-red-400 rounded-full animate-ping opacity-50" style={{animationDelay: '0.5s'}}></div>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-64 h-64 border-2 border-red-300 rounded-full animate-ping opacity-25" style={{animationDelay: '1s'}}></div>
                            </div>

                            {/* Center radar icon */}
                            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
                                <Radar size={32} className="text-white" />
                            </div>
                        </div>
                    </div>

                    {/* Radar scanning text */}
                    <div className="absolute bottom-32 left-0 right-0 text-center">
                        <div className="bg-black/80 text-white px-6 py-3 rounded-full mx-auto inline-block backdrop-blur-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                <span className="text-sm font-medium">{t('services.searchingNearby')}</span>
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Map */}
            <div className="absolute top-0 bottom-0 left-0 right-0">
                <YMaps query={{
                    lang: "ru_RU",
                    apikey: YANDEX_API,
                    load: "package.full",
                }}>
                    <Map
                        // @ts-ignore
                        instanceRef={mapRef}
                        state={{
                            center: mapCenter,
                            zoom: zoom,
                            behaviors: ["default", "scrollZoom"],
                            controls: [],
                        }}
                        options={{
                            suppressMapOpenBlock: true,
                            yandexMapDisablePoiInteractivity: true,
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
                                    hintContent: t('home.yourLocation'),
                                    balloonContent:
                                        `<strong>${t('home.hereYouAre')}</strong>`,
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
                        ">(${location.review_count} ${t('home.reviews')})</span>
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
                        ${t('home.viewDetails')} →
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
                        ${t('home.createRoute')}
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
                                setUserLocation(newCoords);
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
                <svg
                    width={28}
                    height={28}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="duration-300 transform group-hover:rotate-180"
                >
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88 16.24,7.76" />
                </svg>
            </button>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default Home;
