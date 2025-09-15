import { Phone, Mail, MessageCircle, MapPin, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Shop } from "@/types";

interface ContactInfoProps {
  shop: Shop;
  showMap?: boolean;
}

export function ContactInfo({ shop, showMap = false }: ContactInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Contact Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3  grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium">{shop.phone}</p>
              <p className="text-sm text-muted-foreground">Call us anytime</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MessageCircle className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium">{shop.telegram}</p>
              <p className="text-sm text-muted-foreground">Telegram support</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium">{shop.email}</p>
              <p className="text-sm text-muted-foreground">Email support</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium">Working Hours</p>
              <p className="text-sm text-muted-foreground">
                {shop.workingHours}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
            <div>
              <p className="font-medium">Address</p>
              <p className="text-sm text-muted-foreground">{shop.address}</p>
            </div>
          </div>
        </div>

        {showMap && (
          <div className="mt-4">
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d5990.447254614606!2d69.3524731!3d41.34749280000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2s!4v1757930843540!5m2!1sen!2s"
                className="w-full h-[450px] rounded-lg shadow"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Map"
              />
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button size="sm" className="flex-1">
            <Phone className="w-4 h-4 mr-2" />
            Call Now
          </Button>
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            <MessageCircle className="w-4 h-4 mr-2" />
            Telegram
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
