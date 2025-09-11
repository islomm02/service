import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PaymentMethodsProps {
  methods: string[];
}

export function PaymentMethods({ methods }: PaymentMethodsProps) {
  const getMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case "payme":
        return "💳";
      case "click":
        return "📱";
      case "uzcard":
        return "💳";
      case "humo":
        return "💳";
      case "cash":
        return "💵";
      default:
        return "💳";
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Payment Methods</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {methods.map((method) => (
            <div
              key={method}
              className="flex items-center gap-2 p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
              <span className="text-lg">{getMethodIcon(method)}</span>
              <span className="font-medium text-sm">{method}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            We accept all major payment methods. Secure payments guaranteed.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
