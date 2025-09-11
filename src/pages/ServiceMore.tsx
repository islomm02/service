
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Star, MessageCircle, Phone, MapPin, Clock, Shield, Wrench, Award, Navigation } from "lucide-react";
import Footer from "../module/footer";
import { useEffect, useState, useRef } from "react";
import type { ServiceType } from "../types";
import Rate from "../components/Rate";
import { TelegramIcon } from "../assets/icons";
import { data } from "../hooks/array";
import { YMaps, Map, Placemark } from "react-yandex-maps";
import { API } from "../hooks/getApi";

const ServiceMore = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceType | null>(null);
  const [address, setAddress] = useState<string>("");
  const [route, setRoute] = useState<any>(null);
  const [userCoords, setUserCoords] = useState<number[] | null>(null);
  const [ymapsInstance, setYmapsInstance] = useState<any>(null);
  const mapRef = useRef<any>(null);
  
  // Navigation states
  const [isNavigating, setIsNavigating] = useState(false);
  const [navigationInstructions, setNavigationInstructions] = useState<any[]>([]);
  const [currentInstructionIndex, setCurrentInstructionIndex] = useState(0);
  const [distanceToNext, setDistanceToNext] = useState<number>(0);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [routeProgress, setRouteProgress] = useState<number>(0);
  const [estimatedTimeArrival, setEstimatedTimeArrival] = useState<string>("");
  const [totalDistance, setTotalDistance] = useState<number>(0);
  
  useEffect(() => {
    setService(data.find(item => item.id === Number(id)) || null);
  }, [id]);

  // Voice guidance function
  const speakInstruction = (text: string) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'uz-UZ'; // Uzbek language
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    window.speechSynthesis.speak(utterance);
  };

  // Calculate distance between two points
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Extract navigation instructions from route
  const extractNavigationInstructions = (multiRoute: any) => {
    return new Promise((resolve) => {
      multiRoute.model.events.add('requestsuccess', () => {
        try {
          const routes = multiRoute.getRoutes();
          if (routes.getLength() > 0) {
            const activeRoute = routes.get(0);
            const legs = activeRoute.getPaths();
            const instructions: any[] = [];
            
            // Extract total distance and time
            const distance = activeRoute.getDistance();
            const duration = activeRoute.getDuration();
            setTotalDistance(distance);
            
            // Calculate ETA
            const eta = new Date(Date.now() + duration * 1000);
            setEstimatedTimeArrival(eta.toLocaleTimeString('uz-UZ', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }));

            for (let i = 0; i < legs.getLength(); i++) {
              const leg = legs.get(i);
              const segments = leg.getSegments();
              
              for (let j = 0; j < segments.getLength(); j++) {
                const segment = segments.get(j);
                const geometry = segment.getGeometry();
                const coordinates = geometry.getCoordinates();
                
                if (coordinates.length > 0) {
                  const instruction = {
                    coordinates: coordinates[0],
                    distance: segment.getDistance(),
                    text: segment.getHumanAction() || generateInstructionText(segment, j),
                    maneuver: segment.getAction() || 'continue'
                  };
                  instructions.push(instruction);
                }
              }
            }
            
            setNavigationInstructions(instructions);
            resolve(instructions);
          }
        } catch (error) {
          console.error('Error extracting instructions:', error);
          resolve([]);
        }
      });
    });
  };

  // Generate instruction text fallback
  const generateInstructionText = (segment: any, index: number): string => {
    const action = segment.getAction?.() || 'continue';
    const distance = Math.round(segment.getDistance?.() || 0);
    
    switch (action) {
      case 'turn-right':
        return `${distance} metrda o'ngga buriling`;
      case 'turn-left':
        return `${distance} metrda chapga buriling`;
      case 'continue':
        return `${distance} metr to'g'ri davom eting`;
      case 'arrive':
        return 'Manzilga yetib keldingiz';
      default:
        return `${distance} metr davom eting`;
    }
  };

  // Handle ymaps load and geocoding
  const handleYmapsLoad = (ymapsInstance: any) => {
    setYmapsInstance(ymapsInstance);
    
    if (service?.location && ymapsInstance) {
      console.log('YMaps loaded, starting geocoding...', service.location);
      
      ymapsInstance.ready(() => {
        console.log('YMaps ready, geocoding coordinates:', service.location);
        
        // Try geocoding, but provide fallback
        try {
          ymapsInstance.geocode(service.location, {
            kind: 'house',
            results: 1
          })
            .then((result: any) => {
              console.log('Geocoding result:', result);
              
              const firstGeoObject = result.geoObjects.get(0);
              if (firstGeoObject) {
                const address = firstGeoObject.getAddressLine();
                console.log('Geocoded address:', address);
                setAddress(address);
              } else {
                console.log('No geocoding results found, using fallback');
                // @ts-ignore
                const [lat, lon] = service.location;
                setAddress(`Toshkent shahar (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
              }
            })
            .catch((error: any) => {
              console.error('Geocoding error:', error);
              const [lat, lon] = service.location;
              setAddress(`Toshkent shahar (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
            });
        } catch (error) {
          console.error('Geocoding setup error:', error);
          const [lat, lon] = service.location || [0,0];
          setAddress(`Toshkent shahar (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
        }
      });
    }
  };

  // Start live position tracking for navigation
  const startNavigation = async () => {
    if (!route || navigationInstructions.length === 0) {
      alert("Iltimos, avval marshrut yarating");
      return;
    }

    setIsNavigating(true);
    setCurrentInstructionIndex(0);
    
    // Speak initial instruction
    if (navigationInstructions[0]) {
      speakInstruction(`Navigatsiya boshlandi. ${navigationInstructions[0].text}`);
    }

    // Start watching position
    if (navigator.geolocation) {
      const id = navigator.geolocation.watchPosition(
        (position) => {
          const newCoords = [position.coords.latitude, position.coords.longitude];
          setUserCoords(newCoords);
          updateNavigationProgress(newCoords);
        },
        (error) => {
          console.error("Navigation position error:", error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5000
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
    if (!navigationInstructions.length || currentInstructionIndex >= navigationInstructions.length) {
      return;
    }

    const currentInstruction = navigationInstructions[currentInstructionIndex];
    const distance = calculateDistance(
      currentPos[0], currentPos[1],
      currentInstruction.coordinates[0], currentInstruction.coordinates[1]
    );

    setDistanceToNext(Math.round(distance));

    // Check if we're close to the next instruction (within 50 meters)
    if (distance < 50 && currentInstructionIndex < navigationInstructions.length - 1) {
      // Move to next instruction
      const nextIndex = currentInstructionIndex + 1;
      setCurrentInstructionIndex(nextIndex);
      
      const nextInstruction = navigationInstructions[nextIndex];
      if (nextInstruction) {
        speakInstruction(nextInstruction.text);
      }
    }

    // Check if we've arrived (within 20 meters of destination)
    if (currentInstructionIndex === navigationInstructions.length - 1 && distance < 20) {
      speakInstruction("Manzilga yetib keldingiz!");
      stopNavigation();
    }

    // Calculate overall progress
    const progress = (currentInstructionIndex / Math.max(navigationInstructions.length - 1, 1)) * 100;
    setRouteProgress(Math.min(progress, 100));
  };

  // Get user location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = [position.coords.latitude, position.coords.longitude];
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
  const createRoute = () => {
    if (!userCoords || !service?.location || !ymapsInstance || !mapRef.current) {
      alert("Marshrut yaratib bo'lmaydi. Iltimos, joylashuvni ruxsat bering va xaritani kuting.");
      return;
    }

    console.log('Creating route from', userCoords, 'to', service.location);

    // Clear existing route
    if (route) {
      mapRef.current.geoObjects.remove(route);
    }

    try {
      const multiRoute = new ymapsInstance.multiRouter.MultiRoute({
        referencePoints: [userCoords, service.location],
        params: {
          routingMode: 'auto'
        }
      }, {
        boundsAutoApply: true,
        routeOpenBalloonOnClick: false,
        routeOpenBalloonOnMouseEnter: false,
        wayPointDraggable: false,
        viaPointDraggable: false,
        routeStrokeWidth: 4,
        routeStrokeColor: '#00ca00',
        routeActiveStrokeColor: '#ff6b6b',
        pinIconFillColor: '#ff6b6b',
        pinIconStrokeColor: '#ffffff',
      });

      mapRef.current.geoObjects.add(multiRoute);
      setRoute(multiRoute);
      
      console.log('Route created and added to map');

      multiRoute.model.events.add('requestsuccess', async () => {
        console.log('Route request successful');
        const bounds = multiRoute.getBounds();
        if (bounds && mapRef.current) {
          mapRef.current.setBounds(bounds, {
            checkZoomRange: true,
            zoomMargin: 50
          });
        }
        
        // Extract navigation instructions
        await extractNavigationInstructions(multiRoute);
        console.log('Navigation instructions extracted');
      });

      multiRoute.model.events.add('requestfail', (error: any) => {
        console.log('Route request failed:', error);
        alert('Marshrut topilmadi. Iltimos, qaytadan urinib ko\'ring.');
      });

    } catch (error) {
      console.error('Error creating route:', error);
      alert('Marshrut yaratishda xatolik yuz berdi.');
    }
  };

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-700">Xizmat topilmadi</h2>
          <button 
            onClick={() => navigate('/services')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Orqaga qaytish
          </button>
        </div>
      </div>
    );
  }

  return ( 
    <div className=" pb-[100px] bg-gray-50 overflow-y-auto max-h-screen flex justify-center">
      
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
            {service.name}
          </h1>
          <div></div>
        </div>
      </div>

      
      <div className="relative">
        <img 
          src={"https://t4.ftcdn.net/jpg/05/21/93/17/360_F_521931702_TXOHZBa3tLVISome894Zc061ceab4Txm.jpg"} 
          alt={service.name}
          className="w-full h-64 object-cover"
        />
        {/* <div className="absolute inset-0 bg-black bg-opacity-20"></div> */}
      </div>

      {/* Content */}

      
      <div className=" px-4 -mt-6 relative z-10">
        {/* Main Info Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {service.name}
              </h2>
              <div className="flex gap-3 items-center mb-3">
                <div className="flex items-center mr-4">
                <Rate value={service.star} showLabel={false} readOnly={true} />
                  <span className="ml-2 text-lg font-semibold text-gray-600">
                    ({service.star})
                  </span>
                </div>
                <div className="flex items-center text-gray-600">
                  <MessageCircle size={16} className="mr-1" />
                  <span className="text-sm">{service.comment} ta sharh</span>
                </div>
              </div>
            </div>
            <div className="bg-green-100 px-3 py-1 rounded-full">
              <span className="text-green-800 text-sm font-medium">Ochiq</span>
            </div>
          </div>

          

          {/* Quick Info */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="flex gap-2 items-center text-gray-700">
              <Clock size={20} className="mr-3 text-blue-600" />
              <div>
                <div className="font-medium">Ish vaqti</div>
                <div className="text-sm text-gray-600">09:00 - 18:00</div>
              </div>
            </div>
            <div className="flex items-center text-gray-700">
              <MapPin size={20} className="mr-3 text-red-600" />
              <div>
                <div className="font-medium">Manzil</div>
                <div className="text-sm text-gray-600">Toshkent sh.</div>
              </div>
            </div>
          </div>

          
          <div className="grid grid-cols-3 gap-3">
            <button className="bg-blue-600 text-white px-4 py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-blue-700 transition-colors">
              <Phone size={20} className="mr-2" />
              Qo'ng'iroq qilish
            </button>
            <button className="bg-gray-100 text-gray-700 gap-3 px-4 py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-gray-200 transition-colors">
              <TelegramIcon  />
              Telegram
            </button>
            {!route ? (
              <button 
                onClick={createRoute}
                className="bg-green-600 text-white gap-2 px-4 py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-green-700 transition-colors"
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
            <div className="mt-5 flex items-center justify-between">
              <button
                onClick={() => {
                  if (route && mapRef.current) {
                    mapRef.current.geoObjects.remove(route);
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
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`py-2 px-4 rounded-xl font-medium transition-colors ${
                  voiceEnabled 
                    ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {voiceEnabled ? '🔊 Ovoz yoniq' : '🔇 Ovoz o\'chiq'}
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
                <span className="text-sm font-medium text-purple-600">Keyingi haraket:</span>
                <span className="text-lg font-bold text-purple-700">{distanceToNext}m</span>
              </div>
              <p className="text-purple-800 font-semibold">
                {navigationInstructions[currentInstructionIndex]?.text || "Yo'l ko'rsatmasi yuklanmoqda..."}
              </p>
            </div>

            {/* Progress Info */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">{Math.round(routeProgress)}%</div>
                <div className="text-sm text-gray-500">Tayyorlangan</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">{(totalDistance / 1000).toFixed(1)}km</div>
                <div className="text-sm text-gray-500">Umumiy masofa</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">{estimatedTimeArrival}</div>
                <div className="text-sm text-gray-500">Yetib borish vaqti</div>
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
              <h4 className="font-medium text-gray-700 mb-2">Keyingi yo'l ko'rsatmalar:</h4>
              <div className="space-y-2">
                {navigationInstructions.slice(currentInstructionIndex, currentInstructionIndex + 3).map((instruction, index) => (
                  <div key={index} className={`p-2 rounded-lg text-sm ${
                    index === 0 ? 'bg-purple-100 text-purple-800' : 'bg-gray-50 text-gray-700'
                  }`}>
                    <div className="flex justify-between">
                      <span>{instruction.text}</span>
                      <span className="text-xs opacity-75">{Math.round(instruction.distance)}m</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

 <div className="bg-white  rounded-2xl shadow-lg p-6 mb-26">
          <h3 id="location" className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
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
            {service.location && (
              <YMaps
                query={{
                  lang: 'ru_RU',
                  apikey: API , 
                  load: 'package.full'
                }}
              >
                <Map
                // @ts-ignore
                  instanceRef={mapRef}
                  state={{
                    center: service.location,
                    zoom: 15,
                    behaviors: ["default", "scrollZoom"],
                  }}
                  width="100%"
                  height="100%"
                  onLoad={handleYmapsLoad}
                  modules={['geocode', 'multiRouter.MultiRoute']}
                >
                  <Placemark
                    geometry={service.location}
                    options={{
                      iconLayout: "default#image",
                      iconImageHref: "/location-to.png",
                      iconImageSize: [40, 40],
                      iconImageOffset: [-15, -30],
                    }}
                    properties={{
                      hintContent: service.name,
                      balloonContent: `<strong>${service.name}</strong><br/>${address || 'Toshkent shahar, O\'zbekiston'}`,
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
            {[
              'Diagnostika',
              'Dvigatel ta\'mirlash',
              'Tormoz tizimi',
              'Elektr tizimlari',
              'Konditsioner',
              'Texnik ko\'rik'
            ].map((service, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <span className="text-gray-700">{service}</span>
                <span className="text-gray-500 text-sm">Mavjud</span>
              </div>
            ))}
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
              { icon: Shield, text: "Kafolat beriladi", color: "text-green-600" },
              { icon: Clock, text: "24/7 yordam", color: "text-blue-600" },
              { icon: Award, text: "Tajribali ustalar", color: "text-purple-600" },
              { icon: Wrench, text: "Zamonaviy uskunalar", color: "text-orange-600" }
            ].map((feature, index) => (
              <div key={index} className="flex gap-2 items-center">
                <feature.icon size={20} className={`mr-3 ${feature.color}`} />
                <span className="text-gray-700 text-sm">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold gap-2 text-gray-900 mb-4 flex items-center">
            <MessageCircle size={20} className="mr-2 text-yellow-600" />
            Sharhlar ({service.comment})
          </h3>
          
          
          <div className="space-y-4">
            {[
              {
                name: "Akmal Karimov",
                rating: 5,
                date: "2 kun oldin",
                comment: "Juda yaxshi xizmat ko'rsatildi. Ustalar professional, ishni tez va sifatli bajarishdi."
              },
              {
                name: "Nodira Qodirova", 
                rating: 4,
                date: "1 hafta oldin",
                comment: "Yaxshi servis, faqat biroz qimmat. Ammo sifat yaxshi."
              }
            ].map((review, index) => (
              <div key={index} className="border-b  border-gray-100  last:border-b-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-blue-600 font-semibold text-sm">
                        {review.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{review.name}</div>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i}
                            size={14}
                            className={`${
                              i < review.rating 
                                ? 'text-yellow-400 fill-current' 
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-gray-500 text-sm">{review.date}</span>
                </div>
                <p className="text-gray-700 text-sm ml-13">{review.comment}</p>
              </div>
            ))}
          </div>
          
          <button className="w-full mt-4 py-2 text-blue-600 font-medium text-center hover:bg-blue-50 rounded-lg transition-colors">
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