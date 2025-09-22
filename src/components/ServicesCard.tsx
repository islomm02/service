import { ArrowRight, MapPin, MessageCircleMore } from "lucide-react"
import Rate from "./Rate"
import { useNavigate } from "react-router-dom"
import type {  ServiceList } from "../types"
import { API } from "../hooks/getApi"

const ServicesCard = ({ item }: { item: ServiceList }) => {
  const navigate = useNavigate()
  return (
    <div onClick={() => navigate(`/services/${item.id}`)} className="bg-white z-150 cursor-pointer shadow-sm hover:shadow-md  transition-all duration-300 flex flex-col sm:flex-row justify-between rounded-xl p-3 sm:p-5">
      
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-5 flex-1">
        <img
          src={
            (item?.images && item.images.length > 0 ? API + item.images[0].image_url : "https://thumb.ac-illust.com/b1/b170870007dfa419295d949814474ab2_t.jpeg")
          }
          alt="Service_img"
          className="rounded-lg object-cover border border-gray-100 w-full h-40 sm:w-32 sm:h-20 md:w-40 md:h-28 lg:w-48 lg:h-32"
        />

        <div className="flex flex-col justify-between flex-1">
          <div>
            <p className="font-semibold text-base sm:text-lg text-gray-900 line-clamp-1">{item?.name}</p>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 sm:mt-2 line-clamp-2 sm:line-clamp-3">
              {item?.description ||
                "Lorem ipsum dolor sit amet consectetur adipisicing elit. Facilis, omnis. Dolorem explicabo tenetur id ducimus vel animi."}
            </p>
          </div>

          <div className="mt-2 sm:mt-3 space-y-1 text-xs sm:text-sm text-gray-500">
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 gap-1">
              <div className="flex items-center gap-1 sm:gap-2">
                <Rate showLabel={false} value={item?.average_rating } readOnly size="small" /> ({item?.average_rating })
              </div>
              <p className="flex items-center gap-1 sm:gap-2">
                <MessageCircleMore size={14} className="sm:w-4 sm:h-4" /> {item?.review_count || 0}-ta sharhlar
              </p>
            </div>
            <p className="flex items-center gap-1 sm:gap-2">
              <MapPin size={14} className="sm:w-4 sm:h-4" /> {item.address}
            </p>
          </div>
        </div>
      </div>

      
      <button
        
        className="flex cursor-pointer items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-700 transition mt-3 sm:mt-0 sm:ml-4 py-2 sm:py-0"
      >
        Batafsil <ArrowRight size={14} className="sm:w-4 sm:h-4" />
      </button>
    </div>
  )
}

export default ServicesCard
