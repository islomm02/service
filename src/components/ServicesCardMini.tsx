import { ArrowRight, MapPin, MessageCircleMore } from "lucide-react"
import Rate from "./Rate"
import { useNavigate } from "react-router-dom"

const ServicesCardMini = ({ item }: { item: any }) => {
  const navigate = useNavigate()
  return (
    <div className="bg-white mb-[5px] shadow-sm hover:shadow-md transition-all duration-200 flex gap-3 rounded-lg p-3 border border-gray-100">
      
      <img
        src={
          (item.properties.images && item.properties.images.length > 0 ? item.properties.images[0].image : null) ||
          item.img ||
          `https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6x5nM5T2YzwB-nFX64UVA5ZArGU6w_p4olg&s`
        }
        alt="Service_img"
        className="rounded-lg object-cover w-16 h-16 flex-shrink-0"
      />

      {/* Content */}
      <div className="flex flex-col justify-between flex-1 min-w-0">
        <div>
          <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">{item.properties.name}</h3>
          <p className="text-xs text-gray-600 mt-1 line-clamp-1">
            {item.properties.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Rate showLabel={false} value={item.properties.average_rating || item.star} readOnly size="small" />
              {item.properties.average_rating || item.star}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircleMore size={12} />
              {item.properties.review_count || item.comment}
            </span>
          </div>
          
          <button
            onClick={() => navigate(`${item.id}`)}
            className="text-blue-600 hover:text-blue-700 transition-colors"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ServicesCardMini
