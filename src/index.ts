// Практична 2, варіант 6 - будівельні матеріали

type EntityId = string | number

interface BaseProduct {
    readonly id: EntityId
    title: string
    price: number
    description?: string
    tags: string[]
    inStock: boolean
}

// характеристики товару по варіанту
interface Product extends BaseProduct {
    unitOfMeasure: "kg" | "m2" | "m3"
    weightPerUnitKg: number
    isHeavyCargo: boolean
}

function createProduct(data: Product): Product {
    if (data.price < 0) {
        throw new Error("Ціна не може бути менше 0")
    }
    if (data.weightPerUnitKg <= 0) {
        throw new Error("Вага має бути більше 0")
    }

    const product: Product = {
        id: data.id,
        title: data.title,
        price: data.price,
        tags: data.tags,
        inStock: data.inStock,
        unitOfMeasure: data.unitOfMeasure,
        weightPerUnitKg: data.weightPerUnitKg,
        isHeavyCargo: data.isHeavyCargo
    }
    if (data.description) {
        product.description = data.description
    }
    return product
}

function calculateLineTotal(price: number, quantity: number, discountPercent: number = 0): number {
    if (price < 0 || quantity < 0) {
        throw new Error("Ціна і кількість не можуть бути від'ємні")
    }
    if (discountPercent < 0 || discountPercent > 100) {
        throw new Error("Знижка має бути від 0 до 100")
    }

    let total = price * quantity
    total = total - (total * discountPercent) / 100
    return Math.round(total * 100) / 100
}

// ---------------- Рівень 2 ----------------

type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled"

type DeliveryMethod = "cargo_freight" | "courier" | "warehouse_pickup"

interface CartItem {
    product: Product
    quantity: number
}

type TimestampMetadata = {
    readonly createdAt: Date
    updatedAt: Date
}

type Order = {
    readonly orderId: string
    customerEmail: string
    items: CartItem[]
    status: OrderStatus
    delivery: DeliveryMethod
} & TimestampMetadata

// рахує скільки важить все замовлення
function calculateOrderWeight(items: CartItem[]): number {
    let weight = 0
    for (const item of items) {
        weight += item.product.weightPerUnitKg * item.quantity
    }
    return weight
}

function updateOrderStatus(order: Order, newStatus: OrderStatus): Order {
    if (order.status === "cancelled" || order.status === "delivered") {
        throw new Error("Замовлення вже " + order.status + ", статус змінити не можна")
    }

    // повертаємо новий об'єкт, старий не чіпаємо
    return { ...order, status: newStatus, updatedAt: new Date() }
}

function validateCustomerInput(input: unknown): string {
    if (typeof input !== "string") {
        throw new TypeError("Email має бути рядком, а прийшло: " + typeof input)
    }

    const email = input.trim()
    if (email === "") {
        throw new Error("Email порожній")
    }
    if (!email.includes("@")) {
        throw new Error("В email немає символу @")
    }
    return email
}

// ---------------- перевірка ----------------

console.log("--- Каталог будівельних матеріалів ---")

const blocks = createProduct({
    id: "mat-204",
    title: "Газоблок D500 600x300x200",
    price: 1850,
    tags: ["стіновий матеріал", "газобетон"],
    inStock: true,
    unitOfMeasure: "m3",
    weightPerUnitKg: 550,
    isHeavyCargo: true
})

console.log(
    "Додано матеріал: " +
        blocks.title +
        " (" +
        blocks.weightPerUnitKg +
        " кг за 1 " +
        blocks.unitOfMeasure +
        ", важкий вантаж: " +
        (blocks.isHeavyCargo ? "так" : "ні") +
        ")"
)

const lineTotal = calculateLineTotal(blocks.price, 12, 7)
console.log("Вартість 12 м3 зі знижкою 7%: " + lineTotal + " грн")

const rawEmail: unknown = "  prorab@budmarket.ua  "
const email = validateCustomerInput(rawEmail)
console.log("Email після перевірки: " + email)

const items: CartItem[] = [{ product: blocks, quantity: 12 }]
const weight = calculateOrderWeight(items)

let delivery: DeliveryMethod = "courier"
if (weight > 500) {
    delivery = "cargo_freight"
}

const order: Order = {
    orderId: "ord-7731",
    customerEmail: email,
    items: items,
    status: "pending",
    delivery: delivery,
    createdAt: new Date(),
    updatedAt: new Date()
}

console.log(
    "Замовлення " +
        order.orderId +
        ": " +
        order.status +
        ", доставка: " +
        order.delivery +
        ", вага: " +
        weight +
        " кг"
)

const order2 = updateOrderStatus(order, "processing")
console.log("Новий статус: " + order2.status + ", оновлено: " + order2.updatedAt.toISOString())

const order3 = updateOrderStatus(order2, "delivered")
try {
    updateOrderStatus(order3, "cancelled")
} catch (e) {
    console.log("Помилка: " + (e as Error).message)
}
