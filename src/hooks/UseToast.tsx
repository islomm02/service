import { toast as sonnerToast } from "sonner"

interface ToastOptions {
  title: string
  description?: string
  variant?: "default" | "destructive" | "success"
  duration?: number
}

export const toast = ({ title, description, variant = "default", duration = 4000 }: ToastOptions) => {
  const message = description ? `${title}: ${description}` : title

  switch (variant) {
    case "success":
      return sonnerToast.success(message, { duration })
    case "destructive":
      return sonnerToast.error(message, { duration })
    default:
      return sonnerToast(message, { duration })
  }
}

// shadcn/ui toast hook bilan bir xil interface uchun
export const useToast = () => {
  return { toast }
}