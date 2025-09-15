import { Star } from "lucide-react"

interface StarRatingProps {
  rating: number
  maxRating?: number
  size?: "sm" | "md" | "lg"
  showValue?: boolean
  reviewCount?: number
}

export function StarRating({ rating, maxRating = 5, size = "md", showValue = false, reviewCount }: StarRatingProps) {
  const sizeClasses = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }

  const textSizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  }

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {Array.from({ length: maxRating }, (_, i) => {
          const starValue = i + 1
          const isFilled = starValue <= rating
          const isPartial = starValue > rating && starValue - 1 < rating

          return (
            <Star
              key={i}
              className={`${sizeClasses[size]} ${
                isFilled
                  ? "fill-yellow-400 text-yellow-400"
                  : isPartial
                    ? "fill-yellow-200 text-yellow-400"
                    : "fill-gray-200 text-gray-200"
              }`}
            />
          )
        })}
      </div>

      {showValue && (
        <span className={`${textSizeClasses[size]} text-muted-foreground ml-1`}>
          {rating.toFixed(1)}
          {reviewCount && ` (${reviewCount})`}
        </span>
      )}
    </div>
  )
}
