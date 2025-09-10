import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Search, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import NotFoundimg from "@/assets/Notfoundimg.svg";

export default function NotFound() {
  return (
    <div className="min-h-screen p-10 flex justify-center bg-background">
      <main className="container mx-auto ">
        <Card className="text-center shadow-lg">
          <CardContent className="py-16 flex gap-3 flex-col items-center">
            <div className="mb-8 flex gap-3 flex-col">
              <h2 className="text-2xl font-semibold mb-4">Sahifa topolmadi</h2>
              <img src={NotFoundimg} alt="Not found img" />
              <p className="text-muted-foreground mb-8">
                Kechirasiz, siz izlayotgan sahifa topilmadi. Sahifa
                ko‘chirilgan, o‘chirilgan yoki siz noto‘g‘ri URL manzilini
                kiritgan bo‘lishingiz mumkin.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/">
                <Button className="w-full sm:w-auto bg-primary text-primary-foreground">
                  <Home className="w-4 h-4 mr-2" />
                  Go Home
                </Button>
              </Link>

              <Link to="/shop">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto bg-transparent">
                  <Search className="w-4 h-4 mr-2" />
                  Browse Products
                </Button>
              </Link>

              <Button
                variant="ghost"
                onClick={() => window.history.back()}
                className="w-full sm:w-auto">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
