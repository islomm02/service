"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
}

export function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const [currentImage, setCurrentImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="space-y-4">
      {/* Main image */}
      <Card className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={images[currentImage] || "/placeholder.svg"}
          alt={`${productName} - Image ${currentImage + 1}`}
          className={`object-cover transition-transform duration-300 ${
            isZoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in"
          }`}
          onClick={() => setIsZoomed(!isZoomed)}
        />

        {/* Navigation arrows */}
        {images.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 p-0 bg-background/80 hover:bg-background"
              onClick={prevImage}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 p-0 bg-background/80 hover:bg-background"
              onClick={nextImage}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </>
        )}

        {/* Zoom indicator */}
        <div className="absolute bottom-2 right-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-8 h-8 p-0 bg-background/80 hover:bg-background"
            onClick={() => setIsZoomed(!isZoomed)}>
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-2 left-2 bg-background/80 px-2 py-1 rounded text-xs">
            {currentImage + 1} / {images.length}
          </div>
        )}
      </Card>

      {/* Thumbnail navigation */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.map((image, index) => (
            <button
              key={index}
              className={`relative flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-colors ${
                index === currentImage
                  ? "border-primary"
                  : "border-border hover:border-primary/50"
              }`}
              onClick={() => setCurrentImage(index)}>
              <img
                src={image || "/placeholder.svg"}
                alt={`${productName} thumbnail ${index + 1}`}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
