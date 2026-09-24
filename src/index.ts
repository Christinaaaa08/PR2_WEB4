export type EntityId = string | number;

export interface BaseProduct {
  readonly id: EntityId;
  title: string;
  price: number;
  description?: string;
  tags: string[];
  inStock: boolean;
}

export interface FoodCharacteristics {
  weightGrams: number;
  calories: number;
  isSpicy: boolean;
  allergens: string[];
}

export interface Product extends BaseProduct, FoodCharacteristics {}

export type CreateProductDTO = Omit<Product, "id"> & { id?: EntityId };

export function createProduct(data: Product): Product {
  if (data.price < 0) {
    throw new Error("Ціна товару не може бути від'ємною");
  }
  if (data.weightGrams < 0 || data.calories < 0) {
    throw new Error(
      "Вага та калорійність не можуть бути від'ємними значеннями",
    );
  }

  return {
    ...data,
    tags: [...data.tags],
    allergens: [...data.allergens],
  };
}

export function calculateLineTotal(
  price: number,
  quantity: number,
  discountPercent: number = 0,
): number {
  if (price < 0) {
    throw new Error("Ціна не може бути від'ємною");
  }
  if (quantity < 0) {
    throw new Error("Кількість не може бути від'ємною");
  }
  if (discountPercent < 0 || discountPercent > 100) {
    throw new Error("Відсоток знижки повинен бути в діапазоні від 0 до 100");
  }

  const grossTotal = price * quantity;
  const discountAmount = grossTotal * (discountPercent / 100);

  return Number((grossTotal - discountAmount).toFixed(2));
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type DeliveryMethod =
  | "express_courier"
  | "scheduled_courier"
  | "takeaway";

export interface CartItem {
  product: Product;
  quantity: number;
}

export type TimestampMetadata = {
  readonly createdAt: Date;
  updatedAt: Date;
};

export type Order = {
  readonly orderId: string;
  customerEmail: string;
  items: CartItem[];
  status: OrderStatus;
  delivery: DeliveryMethod;
} & TimestampMetadata;

export function updateOrderStatus(order: Order, newStatus: OrderStatus): Order {
  if (order.status === "cancelled" || order.status === "delivered") {
    throw new Error(
      `Неможливо змінити статус замовлення у фінальному стані: "${order.status}"`,
    );
  }

  return {
    ...order,
    status: newStatus,
    updatedAt: new Date(),
  };
}

export function validateCustomerInput(input: unknown): string {
  if (typeof input !== "string") {
    throw new TypeError(`Очікувався тип "string", отримано: "${typeof input}"`);
  }

  const sanitizedEmail = input.trim();

  if (sanitizedEmail.length === 0) {
    throw new Error("Рядок не може бути порожнім");
  }

  if (
    !sanitizedEmail.includes("@") ||
    sanitizedEmail.startsWith("@") ||
    sanitizedEmail.endsWith("@")
  ) {
    throw new Error(
      "Некоректний формат email: відсутній або неправильно розміщений символ '@'",
    );
  }

  return sanitizedEmail;
}

function main() {
console.log("=== СИСТЕМА ОБРОБКИ ЗАМОВЛЕНЬ (E-COMMERCE CORE) ===");

  const ramen: Product = createProduct({
    id: "prod-200",
    title: "Кусо Рамен",
    price: 320,
    tags: ["супи", "японська кухня", "гаряче"],
    inStock: true,
    weightGrams: 550,
    calories: 680,
    isSpicy: true,
    allergens: ["соя", "глютен", "яйця"],
  });

  console.log(
    "Створено товар:",
    ramen.title,
    `(${ramen.weightGrams}г, ${ramen.calories} ккал)`,
  );

  const lineTotal = calculateLineTotal(ramen.price, 2, 10);
  console.log(`Вартість 2 порцій зі знижкою 10%: ${lineTotal} грн`);

  const rawEmailInput: unknown = "   customer@restaurant.ua  ";
  const validEmail = validateCustomerInput(rawEmailInput);
  console.log(`Валідований email: "${validEmail}"`);

  const initialOrder: Order = {
    orderId: "ord-8831",
    customerEmail: validEmail,
    items: [{ product: ramen, quantity: 2 }],
    status: "pending",
    delivery: "express_courier",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  console.log(
    `Початковий стан замовлення [${initialOrder.orderId}]: ${initialOrder.status}`,
  );

  const processingOrder = updateOrderStatus(initialOrder, "processing");
  console.log(
    `Оновлений стан: ${processingOrder.status}, updatedAt: ${processingOrder.updatedAt.toISOString()}`,
  );

  const deliveredOrder = updateOrderStatus(processingOrder, "delivered");
  try {
    updateOrderStatus(deliveredOrder, "cancelled");
  } catch (error) {
    if (error instanceof Error) {
      console.log("Очікуваний перехоп помилки:", error.message);
    }
  }
}

main();
