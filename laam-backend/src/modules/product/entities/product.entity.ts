export class Variant {
  id: string;
  size: string;
  stock: number;

  constructor(data: Variant) {
    this.id = data.id;
    this.size = data.size;
    this.stock = data.stock;
  }
}

export class DeliveryOption {
  days: number;
  price: number;

  constructor(data: DeliveryOption) {
    this.days = data.days;
    this.price = data.price;
  }
}

export class Delivery {
  standard: DeliveryOption;
  express: DeliveryOption;

  constructor(data: Delivery) {
    this.standard = new DeliveryOption(data.standard);
    this.express = new DeliveryOption(data.express);
  }
}

export class Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  basePrice: number;
  images: string[];
  variants: Variant[];
  delivery: Delivery;
  similarProductIds: string[];

  constructor(data: Product) {
    this.id = data.id;
    this.name = data.name;
    this.brand = data.brand;
    this.category = data.category;
    this.description = data.description;
    this.basePrice = data.basePrice;
    this.images = [...data.images];
    this.variants = data.variants.map((variant) => new Variant(variant));
    this.delivery = new Delivery(data.delivery);
    this.similarProductIds = [...data.similarProductIds];
  }
}
