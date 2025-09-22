import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
    ArrowLeft,
    MessageCircle,
    Phone,
    MapPin,
    Clock,
    Shield,
    Wrench,
    Award,
    Navigation,
    Volume2,
    VolumeOff,
    MessageSquareOff,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import Footer from "../module/footer";
import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import Rate from "../components/Rate";
import { TelegramIcon } from "../assets/icons";
import { YMaps, Map, Placemark } from "react-yandex-maps";
import { API, YANDEX_API } from "../hooks/getApi";
import type { CommentType, Service } from "../types";
import axios from "axios";
import { timeAgo } from "../hooks/Date";

const ServiceMore = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [service, setService] = useState<Service | null>(null);
    const [address, setAddress] = useState<string>("");
    const [route, setRoute] = useState<any>(null);
    const [userCoords, setUserCoords] = useState<number[] | null>(null);
    const [ymapsInstance, setYmapsInstance] = useState<any>(null);
    const mapRef = useRef<any>(null);

    // Navigation states
    const [isNavigating, setIsNavigating] = useState(false);
    const [navigationInstructions, setNavigationInstructions] = useState<any[]>(
        []
    );
    const [currentInstructionIndex, setCurrentInstructionIndex] = useState(0);
    const [distanceToNext, setDistanceToNext] = useState<number>(0);
    const [watchId, setWatchId] = useState<number | null>(null);
    const [voiceEnabled, setVoiceEnabled] = useState(true);
    const [routeProgress, setRouteProgress] = useState<number>(0);
    const [estimatedTimeArrival, setEstimatedTimeArrival] =
        useState<string>("");
    const [totalDistance, setTotalDistance] = useState<number>(0);
    const [comments, setComments] = useState<CommentType[]>([]);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Format time helper function
    const formatTime = (timeString: string) => {
        if (!timeString) return '';
        // If already in HH:MM format, return as is
        if (timeString.match(/^\d{1,2}:\d{2}$/)) {
            return timeString;
        }
        // If in HH:MM:SS format, remove seconds
        if (timeString.match(/^\d{1,2}:\d{2}:\d{2}$/)) {
            return timeString.slice(0, 5);
        }
        // If in other format, try to parse and format
        try {
            const date = new Date(`1970-01-01T${timeString}`);
            return date.toTimeString().slice(0, 5);
        } catch {
            return timeString;
        }
    };

    // Calculate if service is currently open
    const isOpen = useMemo(() => {
        if (!service) return false;

        const now = new Date();
        const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

        // Convert Sunday (0) to 7 to match the working_days format [1,2,3,4,5,6,7]
        const currentDayFormatted = currentDay === 0 ? 7 : currentDay;

        // Check if today is a working day
        const isWorkingDay = service.properties.working_days.includes(currentDayFormatted);

        if (!isWorkingDay) return false;

        // Check if current time is within working hours
        const startTime = formatTime(service.properties.start_time);
        const endTime = formatTime(service.properties.end_time);

        return currentTime >= startTime && currentTime <= endTime;
    }, [service]);

    const nextImage = () => {
        if (
            service?.properties.images &&
            service.properties.images.length > 0
        ) {
            setCurrentImageIndex((prev) =>
                prev === service.properties.images.length - 1 ? 0 : prev + 1
            );
        }
    };

    const previousImage = () => {
        if (
            service?.properties.images &&
            service.properties.images.length > 0
        ) {
            setCurrentImageIndex((prev) =>
                prev === 0 ? service.properties.images.length - 1 : prev - 1
            );
        }
    };

    useEffect(() => {
        const fetchService = async () => {
            try {
                const res = await axios.get(`${API}/api/service/${id}`);
                console.log(res.data.data);
                setService(res.data.data);
            } catch (error) {
                console.log(error);
            }
            try {
                const res = await axios.get(
                    `${API}/api/service/${id}/reviews/`
                );
                setComments(res.data.data.results);
            } catch (error) {
                console.log(error);
            }
        };
        fetchService();
    }, [id]);

    const createRoute = useCallback(() => {
        if (
            !userCoords ||
            !service?.geometry.coordinates ||
            !ymapsInstance ||
            !mapRef.current
        ) {
            alert(
                "Marshrut yaratib bo'lmaydi. Iltimos, joylashuvni ruxsat bering va xaritani kuting."
            );
            return;
        }

        console.log(
            "Creating route from",
            userCoords,
            "to",
            service.geometry.coordinates
        );

        if (route) {
            mapRef.current.geoObjects.remove(route);
        }

        try {
            const multiRoute = new ymapsInstance.multiRouter.MultiRoute(
                {
                    referencePoints: [userCoords, service.geometry.coordinates],
                    params: {
                        routingMode: "auto",
                    },
                },
                {
                    boundsAutoApply: true,
                    routeOpenBalloonOnClick: false,
                    routeOpenBalloonOnMouseEnter: false,
                    wayPointDraggable: false,
                    viaPointDraggable: false,
                    routeStrokeWidth: 4,
                    routeStrokeColor: "#00ca00",
                    routeActiveStrokeColor: "#ff6b6b",
                    pinIconFillColor: "#ff6b6b",
                    pinIconStrokeColor: "#ffffff",
                }
            );

            mapRef.current.geoObjects.add(multiRoute);
            setRoute(multiRoute);

            console.log("Route created and added to map");

            multiRoute.model.events.add("requestsuccess", async () => {
                console.log("Route request successful");
                const bounds = multiRoute.getBounds();
                if (bounds && mapRef.current) {
                    mapRef.current.setBounds(bounds, {
                        checkZoomRange: true,
                        zoomMargin: 50,
                    });
                }

                try {
                    // @ts-ignore
                    const instructions = await extractNavigationInstructions(
                        multiRoute
                    );
                } catch (error) {
                    console.error(
                        "Failed to extract navigation instructions:",
                        error
                    );
                }
            });

            multiRoute.model.events.add("requestfail", (error: any) => {
                console.log("Route request failed:", error);
                alert("Marshrut topilmadi. Iltimos, qaytadan urinib ko'ring.");
            });
        } catch (error) {
            console.error("Error creating route:", error);
            alert("Marshrut yaratishda xatolik yuz berdi.");
        }
    }, [userCoords, service, ymapsInstance, mapRef, route]);

    useEffect(() => {
        const autoRoute = searchParams.get("autoRoute");
        if (
            autoRoute === "true" &&
            service &&
            userCoords &&
            ymapsInstance &&
            !route
        ) {
            const timer = setTimeout(() => {
                console.log("Auto-creating route from Home page");
                createRoute();
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [service, userCoords, ymapsInstance, searchParams, route, createRoute]);

    // Voice guidance function
    const speakInstruction = (text: string) => {
        if (!voiceEnabled || !window.speechSynthesis) return;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "uz-UZ"; // Uzbek language
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        window.speechSynthesis.speak(utterance);
    };

    // Calculate distance between two points
    const calculateDistance = (
        lat1: number,
        lon1: number,
        lat2: number,
        lon2: number
    ): number => {
        const R = 6371000; // Earth's radius in meters
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1 * Math.PI) / 180) *
                Math.cos((lat2 * Math.PI) / 180) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    // Extract navigation instructions from route
    const extractNavigationInstructions = (multiRoute: any) => {
        return new Promise((resolve) => {
            try {
                const routes = multiRoute.getRoutes();
                if (routes.getLength() > 0) {
                    const activeRoute = routes.get(0);

                    // Extract total distance and time
                    const distance = activeRoute.getDistance();
                    const duration = activeRoute.getDuration();
                    setTotalDistance(distance);

                    // Calculate ETA
                    const eta = new Date(Date.now() + duration * 1000);
                    setEstimatedTimeArrival(
                        eta.toLocaleTimeString("uz-UZ", {
                            hour: "2-digit",
                            minute: "2-digit",
                        })
                    );

                    // Create basic instructions from waypoints
                    const wayPoints = activeRoute.getWayPoints();
                    const instructions: any[] = [];

                    // Add start instruction
                    if (userCoords) {
                        instructions.push({
                            coordinates: userCoords,
                            distance: 0,
                            text: "Navigatsiya boshlandi. Yo'lni kuzatib boring.",
                            maneuver: "start",
                        });
                    }

                    // Add waypoint instructions
                    for (let i = 0; i < wayPoints.getLength(); i++) {
                        const wayPoint = wayPoints.get(i);
                        const coords = wayPoint.geometry.getCoordinates();

                        if (i === wayPoints.getLength() - 1) {
                            // Final destination
                            instructions.push({
                                coordinates: coords,
                                distance: Math.round(distance / 2), // Approximate distance
                                text: "Manzilga yaqinlashyapsiz.",
                                maneuver: "arrive",
                            });
                        } else {
                            instructions.push({
                                coordinates: coords,
                                distance: Math.round(
                                    (distance / wayPoints.getLength()) * (i + 1)
                                ),
                                text: `${Math.round(
                                    (distance / wayPoints.getLength()) * (i + 1)
                                )} metr davom eting.`,
                                maneuver: "continue",
                            });
                        }
                    }

                    console.log(
                        "Navigation instructions created:",
                        instructions
                    );
                    setNavigationInstructions(instructions);
                    resolve(instructions);
                } else {
                    console.log("No routes found");
                    resolve([]);
                }
            } catch (error) {
                console.error("Error extracting instructions:", error);

                if (!userCoords || !service?.geometry.coordinates) {
                    console.log(
                        "Missing coordinates for fallback instructions"
                    );
                    resolve([]);
                    return;
                }

                const distance = calculateDistance(
                    userCoords[0],
                    userCoords[1],
                    service.geometry.coordinates[0],
                    service.geometry.coordinates[1]
                );

                setTotalDistance(distance);

                // Calculate ETA (assuming 30 km/h average speed)
                const avgSpeedKmH = 30;
                const durationMinutes = (distance / 1000 / avgSpeedKmH) * 60;
                const eta = new Date(Date.now() + durationMinutes * 60 * 1000);
                setEstimatedTimeArrival(
                    eta.toLocaleTimeString("uz-UZ", {
                        hour: "2-digit",
                        minute: "2-digit",
                    })
                );

                const basicInstructions = [
                    {
                        coordinates: userCoords,
                        distance: 0,
                        text: "Navigatsiya boshlandi. Marshrutni kuzatib boring.",
                        maneuver: "start",
                    },
                    {
                        coordinates: [
                            (userCoords[0] + service.geometry.coordinates[0]) /
                                2,
                            (userCoords[1] + service.geometry.coordinates[1]) /
                                2,
                        ],
                        distance: Math.round(distance / 2),
                        text: `${Math.round(distance / 2)} metr davom eting.`,
                        maneuver: "continue",
                    },
                    {
                        coordinates: [
                            service.geometry.coordinates[0],
                            service.geometry.coordinates[1],
                        ],
                        distance: Math.round(distance),
                        text: "Manzilga yetib keldingiz!",
                        maneuver: "arrive",
                    },
                ];

                console.log(
                    "Fallback instructions created:",
                    basicInstructions
                );
                setNavigationInstructions(basicInstructions);
                resolve(basicInstructions);
            }
        });
    };

    // @ts-ignore
    const generateInstructionText = (segment: any, index: number): string => {
        const action = segment.getAction?.() || "continue";
        const distance = Math.round(segment.getDistance?.() || 0);

        switch (action) {
            case "turn-right":
                return `${distance} metrda o'ngga buriling`;
            case "turn-left":
                return `${distance} metrda chapga buriling`;
            case "continue":
                return `${distance} metr to'g'ri davom eting`;
            case "arrive":
                return "Manzilga yetib keldingiz";
            default:
                return `${distance} metr davom eting`;
        }
    };

    // Handle ymaps load and geocoding
    const handleYmapsLoad = (ymapsInstance: any) => {
        setYmapsInstance(ymapsInstance);

        if (service?.geometry.coordinates && ymapsInstance) {
            ymapsInstance.ready(() => {
                try {
                    ymapsInstance
                        .geocode(service.geometry.coordinates, {
                            kind: "house",
                            results: 1,
                        })
                        .then((result: any) => {
                            console.log("Geocoding result:", result);

                            const firstGeoObject = result.geoObjects.get(0);
                            if (firstGeoObject) {
                                const address = firstGeoObject.getAddressLine();
                                console.log("Geocoded address:", address);
                                setAddress(address);
                            } else {
                                console.log(
                                    "No geocoding results found, using fallback"
                                );
                                setAddress("Joy nomi topilmadi");
                            }
                        })
                        .catch((error: any) => {
                            console.error("Geocoding error:", error);
                            setAddress("Joy nomi topilmadi");
                        });
                } catch (error) {
                    console.error("Geocoding setup error:", error);
                    setAddress("Joy nomi topilmadi");
                }
            });
        }
    };

    // Start live position tracking for navigation
    const startNavigation = async () => {
        console.log("startNavigation called");
        console.log("route exists:", !!route);
        console.log(
            "navigationInstructions length:",
            navigationInstructions.length
        );
        console.log("navigationInstructions:", navigationInstructions);

        if (!route || navigationInstructions.length === 0) {
            alert("Iltimos, avval marshrut yarating");
            return;
        }

        setIsNavigating(true);
        setCurrentInstructionIndex(0);

        if (navigationInstructions[0]) {
            speakInstruction(
                `Navigatsiya boshlandi. ${navigationInstructions[0].text}`
            );
        }

        if (navigator.geolocation) {
            const id = navigator.geolocation.watchPosition(
                (position) => {
                    const newCoords = [
                        position.coords.latitude,
                        position.coords.longitude,
                    ];
                    setUserCoords(newCoords);
                    updateNavigationProgress(newCoords);
                },
                (error) => {
                    console.error("Navigation position error:", error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 5000,
                }
            );
            setWatchId(id);
        }
    };

    // Stop navigation
    const stopNavigation = () => {
        setIsNavigating(false);
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            setWatchId(null);
        }
        window.speechSynthesis?.cancel();
        setCurrentInstructionIndex(0);
        setDistanceToNext(0);
        setRouteProgress(0);
    };

    // Update navigation progress based on current position
    const updateNavigationProgress = (currentPos: number[]) => {
        if (
            !navigationInstructions.length ||
            currentInstructionIndex >= navigationInstructions.length
        ) {
            return;
        }

        const currentInstruction =
            navigationInstructions[currentInstructionIndex];
        const distance = calculateDistance(
            currentPos[0],
            currentPos[1],
            currentInstruction.coordinates[0],
            currentInstruction.coordinates[1]
        );

        setDistanceToNext(Math.round(distance));

        // Check if we're close to the next instruction (within 100 meters)
        if (
            distance < 100 &&
            currentInstructionIndex < navigationInstructions.length - 1
        ) {
            // Move to next instruction
            const nextIndex = currentInstructionIndex + 1;
            setCurrentInstructionIndex(nextIndex);

            const nextInstruction = navigationInstructions[nextIndex];
            if (nextInstruction) {
                speakInstruction(nextInstruction.text);
            }
        }

        // Check if we've arrived at final destination (within 30 meters and only if it's the last instruction)
        const finalDestination = service?.geometry.coordinates;
        if (
            finalDestination &&
            currentInstructionIndex === navigationInstructions.length - 1
        ) {
            const distanceToFinalDestination = calculateDistance(
                currentPos[0],
                currentPos[1],
                finalDestination[0],
                finalDestination[1]
            );

            if (distanceToFinalDestination < 30) {
                speakInstruction("Manzilga yetib keldingiz!");
                stopNavigation();
            }
        }

        // Calculate overall progress
        const progress =
            (currentInstructionIndex /
                Math.max(navigationInstructions.length - 1, 1)) *
            100;
        setRouteProgress(Math.min(progress, 100));
    };

    // Get user location on component mount
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const coords = [
                        position.coords.latitude,
                        position.coords.longitude,
                    ];
                    setUserCoords(coords);
                },
                (error) => {
                    console.log("Geolocation error:", error);
                }
            );
        }
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
            }
            window.speechSynthesis?.cancel();
        };
    }, [watchId]);

    // Create route function

    if (!service) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-700">
                        Xizmat topilmadi
                    </h2>
                    <button
                        onClick={() => navigate("/services")}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Orqaga qaytish
                    </button>
                </div>
            </div>
        );
    }

    if (!service) return null;

    return (
        <div className=" !pb-[100px] bg-gray-50 overflow-y-auto max-h-screen flex justify-center">
            <div className="w-full  mx-auto">
                <div className="bg-white  shadow-sm sticky top-0 z-50">
                    <div className="px-4 py-3 justify-between flex items-center">
                        <button
                            onClick={() => navigate(-1)}
                            className="mr-3 p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <ArrowLeft size={24} className="text-gray-700" />
                        </button>
                        <h1 className="text-lg text-center  font-semibold text-gray-900 truncate">
                            {service.properties.name}
                        </h1>
                        <div></div>
                    </div>
                </div>

                <div className="relative">
                    {service.properties.images &&
                    service.properties.images.length > 0 ? (
                        <>
                            <div className="w-full max-w-4xl mx-auto h-64 sm:h-80 md:h-96 overflow-hidden bg-gray-100 rounded-lg">
                                <img
                                    src={
                                        service.properties.images[
                                            currentImageIndex
                                        ]?.image
                                    }
                                    alt={service.properties.name}
                                    className="w-full h-full object-contain sm:object-cover"
                                />
                            </div>

                            {service.properties.images.length > 1 && (
                                <>
                                    <button
                                        onClick={previousImage}
                                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200"
                                    >
                                        <ChevronLeft size={24} />
                                    </button>
                                    <button
                                        onClick={nextImage}
                                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200"
                                    >
                                        <ChevronRight size={24} />
                                    </button>

                                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                                        {service.properties.images.map(
                                            (_, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() =>
                                                        setCurrentImageIndex(
                                                            index
                                                        )
                                                    }
                                                    className={`w-2 h-2 rounded-full transition-all duration-200 ${
                                                        index ===
                                                        currentImageIndex
                                                            ? "bg-white"
                                                            : "bg-white bg-opacity-50"
                                                    }`}
                                                />
                                            )
                                        )}
                                    </div>
                                </>
                            )}
                        </>
                    ) : (
                        <div className="w-full max-w-4xl mx-auto h-64 sm:h-80 md:h-96 overflow-hidden bg-gray-100 rounded-lg">
                            <img
                                src="https://t4.ftcdn.net/jpg/05/21/93/17/360_F_521931702_TXOHZBa3tLVISome894Zc061ceab4Txm.jpg"
                                alt={service.properties.name}
                                className="w-full h-full object-contain sm:object-cover"
                            />
                        </div>
                    )}
                </div>

                

                <div className=" px-4 -mt-6 relative z-10">
                    {/* Main Info Card */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                    {service.properties.name}
                                </h2>
                                <div className="flex gap-3 items-center mb-3">
                                    <div className="flex items-center mr-4">
                                        <Rate
                                            value={
                                                service.properties
                                                    .average_rating
                                            }
                                            showLabel={false}
                                            readOnly={true}
                                        />
                                        <span className="ml-2 text-lg font-semibold text-gray-600">
                                            ({service.properties.average_rating}
                                            )
                                        </span>
                                    </div>
                                    <div className="flex items-center text-gray-600">
                                        <MessageCircle
                                            size={16}
                                            className="mr-1"
                                        />
                                        <span className="text-sm">
                                            {service.properties.review_count} ta
                                            sharh
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full ${isOpen ? 'bg-green-100' : 'bg-red-100'}`}>
                                <span className={`text-sm font-medium ${isOpen ? 'text-green-800' : 'text-red-800'}`}>
                                    {isOpen ? 'Ochiq' : 'Yopiq'}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="flex gap-2 items-center text-gray-700">
                                <Clock
                                    size={20}
                                    className="mr-3 text-blue-600"
                                />
                                <div>
                                    <div className="font-medium">Ish vaqti</div>
                                    <div className="text-sm text-gray-600">
                                        {formatTime(service.properties.start_time)} - {formatTime(service.properties.end_time)}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <MapPin
                                    size={20}
                                    className="mr-3 text-red-600"
                                />
                                <div>
                                    <div className="font-medium">Manzil</div>
                                    <div className="text-sm text-gray-600">
                                        {service.properties.address}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <a href={`tel:+${service.properties.phone_number}`} className="bg-blue-600 text-white px-4 py-3 rounded-xl text-[10px] font-semibold flex items-center justify-center hover:bg-blue-700 transition-colors">
                                <Phone className="mr-2 w-5 h-5 " />
                                Qo'ng'iroq qilish
                            </a>
                            <a href={service.properties.telegram} target="__blank" className="bg-gray-100 text-gray-700 gap-1 sm:gap-3 text-[14px] px-4 py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-gray-200 transition-colors">
                                 <TelegramIcon className="w-4 h-4" />
                                Telegram
                            </a>
                            {!route ? (
                                <button
                                    onClick={createRoute}
                                    className="bg-green-600 text-white sm:text-[20px] text-[12px] gap-2 px-4 py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-green-700 transition-colors"
                                >
                                    <Navigation size={20} />
                                    Marshrut
                                </button>
                            ) : !isNavigating ? (
                                <button
                                    onClick={startNavigation}
                                    className="bg-purple-600 text-white gap-2 px-4 py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-purple-700 transition-colors"
                                >
                                    <Navigation size={20} />
                                    Boshlash
                                </button>
                            ) : (
                                <button
                                    onClick={stopNavigation}
                                    className="bg-red-600 text-white gap-2 px-4 py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-red-700 transition-colors"
                                >
                                    <Navigation size={20} />
                                    To'xtatish
                                </button>
                            )}
                        </div>

                        {/* Voice Control */}
                        {route && (
                            <div className="!pt-5 flex items-center justify-between">
                                <button
                                    onClick={() => {
                                        if (route && mapRef.current) {
                                            mapRef.current.geoObjects.remove(
                                                route
                                            );
                                        }
                                        setRoute(null);
                                        setNavigationInstructions([]);
                                        stopNavigation();
                                    }}
                                    className="bg-red-100 border-[1px] border-red-600 text-red-600 py-2 px-4 rounded-xl font-medium hover:bg-red-200 transition-colors"
                                >
                                    Marshrutni o'chirish
                                </button>

                                <button
                                    onClick={() =>
                                        setVoiceEnabled(!voiceEnabled)
                                    }
                                    className={`py-2 px-4 rounded-xl font-medium transition-colors ${
                                        voiceEnabled
                                            ? "bg-green-100 text-green-600 border-[1px] border-green-400 hover:bg-green-200"
                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    }`}
                                >
                                    <p className="flex gap-1">
                                        {voiceEnabled ? (
                                            <Volume2 />
                                        ) : (
                                            <VolumeOff />
                                        )}
                                        {voiceEnabled
                                            ? " Ovoz yoniq"
                                            : " Ovoz o'chiq"}
                                    </p>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Navigation Dashboard */}
                    {isNavigating && (
                        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-l-4 border-purple-500">
                            <h3 className="text-lg font-semibold text-purple-700 mb-4 flex items-center">
                                <Navigation size={20} className="mr-2" />
                                Navigatsiya
                            </h3>

                            {/* Current Instruction */}
                            <div className="bg-purple-50 rounded-xl p-4 mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-purple-600">
                                        Keyingi haraket:
                                    </span>
                                    <span className="text-lg font-bold text-purple-700">
                                        {distanceToNext}m
                                    </span>
                                </div>
                                <p className="text-purple-800 font-semibold">
                                    {navigationInstructions[
                                        currentInstructionIndex
                                    ]?.text ||
                                        "Yo'l ko'rsatmasi yuklanmoqda..."}
                                </p>
                            </div>

                            {/* Progress Info */}
                            <div className="grid grid-cols-3 gap-4 mb-4">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-700">
                                        {Math.round(routeProgress)}%
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Tayyorlangan
                                    </div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-700">
                                        {(totalDistance / 1000).toFixed(1)}km
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Umumiy masofa
                                    </div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-700">
                                        {estimatedTimeArrival}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Yetib borish vaqti
                                    </div>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                                <div
                                    className="bg-purple-600 h-3 rounded-full transition-all duration-1000"
                                    style={{ width: `${routeProgress}%` }}
                                ></div>
                            </div>

                            {/* Instruction List */}
                            <div className="max-h-48 overflow-y-auto">
                                <h4 className="font-medium text-gray-700 mb-2">
                                    Keyingi yo'l ko'rsatmalar:
                                </h4>
                                <div className="space-y-2">
                                    {navigationInstructions
                                        .slice(
                                            currentInstructionIndex,
                                            currentInstructionIndex + 3
                                        )
                                        .map((instruction, index) => (
                                            <div
                                                key={index}
                                                className={`p-2 rounded-lg text-sm ${
                                                    index === 0
                                                        ? "bg-purple-100 text-purple-800"
                                                        : "bg-gray-50 text-gray-700"
                                                }`}
                                            >
                                                <div className="flex justify-between">
                                                    <span>
                                                        {instruction.text}
                                                    </span>
                                                    <span className="text-xs opacity-75">
                                                        {Math.round(
                                                            instruction.distance
                                                        )}
                                                        m
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-white  rounded-2xl shadow-lg p-6 mb-26">
                        <h3
                            id="location"
                            className="text-lg font-semibold text-gray-900 mb-4 flex items-center"
                        >
                            <MapPin size={20} className="mr-2 text-red-600" />
                            <div>
                                <div>Joylashuv</div>
                                {address && (
                                    <div className="text-sm font-normal text-gray-600 mt-1">
                                        {address}
                                    </div>
                                )}
                            </div>
                        </h3>
                        <div className="h-64 rounded-xl overflow-hidden">
                            {service.geometry.coordinates && (
                                <YMaps
                                    query={{
                                        lang: "ru_RU",
                                        apikey: YANDEX_API,
                                        load: "package.full",
                                    }}
                                >
                                    <Map
                                        // @ts-ignore
                                        instanceRef={mapRef}
                                        state={{
                                            center: service.geometry
                                                .coordinates,
                                            zoom: 15,
                                            behaviors: ["default", "scrollZoom"],
                                            controls: ["zoomControl", "fullscreenControl"],
                                        }}
                                        options={{
                                            suppressMapOpenBlock: true,
                                            yandexMapDisablePoiInteractivity:
                                                true,
                                        }}
                                        width="100%"
                                        height="100%"
                                        onLoad={handleYmapsLoad}
                                        modules={[
                                            "geocode",
                                            "multiRouter.MultiRoute",
                                        ]}
                                    >
                                        <Placemark
                                            geometry={[
                                                service.geometry.coordinates[0],
                                                service.geometry.coordinates[1],
                                            ]}
                                            options={{
                                                iconLayout: "default#image",
                                                iconImageHref:
                                                    "/location-to.png",
                                                iconImageSize: [40, 40],
                                                iconImageOffset: [-15, -30],
                                            }}
                                            properties={{
                                                hintContent:
                                                    service.properties.name,
                                                balloonContent: `<strong>${
                                                    service.properties.name
                                                }</strong><br/>${
                                                    service.properties
                                                        .address ||
                                                    "Toshkent shahar, O'zbekiston"
                                                }`,
                                            }}
                                        />
                                    </Map>
                                </YMaps>
                            )}
                        </div>
                    </div>
                    {/* Services */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex gap-2 items-center">
                            <Wrench size={20} className="mr-2 text-blue-600" />
                            Xizmatlar
                        </h3>
                        <div className="space-y-3">
                            
                            {service.properties.extra_services.length > 0 ?  service.properties.extra_services.map((service, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                                >
                                    <span className="text-gray-700 capitalize">
                                        {service.name}
                                    </span>
                                    <span className="text-gray-500 text-sm">
                                        Mavjud
                                    </span>
                                </div>
                            )) : <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                                        <h2>Xizmatlar hali mavjud emas.</h2>
                                </div> }
                        </div>
                    </div>

                    {/* Features */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <h3 className="text-lg gap-2 font-semibold text-gray-900 mb-4 flex items-center">
                            <Award size={20} className="mr-2 text-green-600" />
                            Xususiyatlar
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                {
                                    icon: Shield,
                                    text: "Kafolat beriladi",
                                    color: "text-green-600",
                                },
                                {
                                    icon: Clock,
                                    text: "24/7 yordam",
                                    color: "text-blue-600",
                                },
                                {
                                    icon: Award,
                                    text: "Tajribali ustalar",
                                    color: "text-purple-600",
                                },
                                {
                                    icon: Wrench,
                                    text: "Zamonaviy uskunalar",
                                    color: "text-orange-600",
                                },
                            ].map((feature, index) => (
                                <div
                                    key={index}
                                    className="flex gap-2 items-center"
                                >
                                    <feature.icon
                                        size={20}
                                        className={`mr-3 ${feature.color}`}
                                    />
                                    <span className="text-gray-700 text-sm">
                                        {feature.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <h3 className="text-lg font-semibold gap-2 text-gray-900 mb-4 flex items-center">
                            <MessageCircle
                                size={20}
                                className="mr-2 text-yellow-600"
                            />
                            Sharhlar ({service.properties.review_count})
                        </h3>

                        <div className="flex flex-col gap-[20px] ">
                            {comments.length > 0 ? (
                                comments.slice(0, 3).map((review, index) => (
                                    <div
                                        key={index}
                                        className="border-t mt-4 border-gray-100 last:border-b-0"
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                                    <span className="text-blue-600 font-semibold text-sm">
                                                        {review.user_name.charAt(0)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <div className="font-medium text-gray-900">
                                                        {review.user_name}
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Rate
                                                            readOnly={true}
                                                            showLabel={false}
                                                            value={review.average_detailed_rating}
                                                        />
                                                        <p className="text-gray-400">({review.average_detailed_rating})</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-gray-500 text-sm">
                                                {timeAgo(review.created_at)}
                                            </span>
                                        </div>
                                        <p className="text-gray-700 text-sm ml-13">
                                            {review.comment}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center">
                                    <MessageSquareOff />
                                    <h2 className="text-[17px] font-semibold  ">
                                        Hali izoh yo'q
                                    </h2>
                                </div>
                            )}
                        </div>

                        <button
                            disabled={comments.length == 0}
                            onClick={() => navigate("comments")}
                            className={`w-full mt-4 mb-26 py-2 border-[1px] border-blue-200 hover:border-blue-400 text-blue-600 font-medium text-center hover:bg-blue-50 rounded-lg transition-colors ${
                                comments.length == 0
                                    ? "bg-gray-200 text-gray-600 border-gray-300 hover:border-gray-400 hover:bg-gray-200 "
                                    : ""
                            } `}
                        >
                            Barcha sharhlarni ko'rish
                        </button>
                    </div>

                    {/* Map */}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default ServiceMore;
