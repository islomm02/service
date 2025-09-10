import { ArrowRight, MapPin, MessageCircleMore } from "lucide-react"
import Rate from "./Rate"
import { useNavigate } from "react-router-dom"

const ServicesCard = ({ item }: { item: any }) => {
  const navigate = useNavigate()
  return (
    <div className="bg-white shadow-sm hover:shadow-md transition-all duration-300 flex justify-between rounded-xl p-5">
      {/* Left side: Image + content */}
      <div className="flex gap-5">
        <img
          width={200}
          height={140}
          src={
            item.img ||
            `https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6x5nM5T2YzwB-nFX64UVA5ZArGU6w_p4olg&s`
          }
          alt="Service_img"
          className="rounded-lg object-cover border border-gray-100"
        />

        <div className="flex flex-col justify-between">
          <div>
            <p className="font-semibold text-lg text-gray-900">{item.name}</p>
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
              {item.description ||
                "Lorem ipsum dolor sit amet consectetur adipisicing elit. Facilis, omnis."}
            </p>
          </div>

          <div className="mt-3 space-y-1 text-sm text-gray-500">
            <p className="flex items-center gap-2">
              <Rate showLabel={false} value={item.star} readOnly /> ({item.star})
            </p>
            <p className="flex items-center gap-2">
              <MessageCircleMore size={16} /> {item.comment}-ta sharhlar
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={16} /> Toshkent, Mirzo-ulug'bek
            </p>
          </div>
        </div>
      </div>

      {/* Right side: Button */}
      <button
        onClick={() => navigate(`${item.id}`)}
        className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition"
      >
        Batafsil <ArrowRight size={16} />
      </button>
    </div>
  )
}

export default ServicesCard
