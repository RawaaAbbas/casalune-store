export type Product = {
  id: string;
  name: string;
  price: number;
  color: string;
  image?: string;
};

export const products: Product[] = [
  {
    id: "luna-mini",
    name: "The Luna Mini",
    price: 420,
    color: "#e9e4dc",
    // image: "/products/luna-mini.jpg",
  },
  {
    id: "luna-tote",
    name: "The Luna Tote",
    price: 690,
    color: "#d9d4cc",
    // image: "/products/luna-tote.jpg",
  },
  {
    id: "linen-dress",
    name: "Linen Wrap Dress",
    price: 540,
    color: "#cfc8bd",
    // image: "/products/linen-dress.jpg",
  },
  {
    id: "wool-blazer",
    name: "Wool Blazer",
    price: 780,
    color: "#f0ece5",
    // image: "/products/wool-blazer.jpg",
  },
  {
    id: "silk-scarf",
    name: "Silk Scarf",
    price: 190,
    color: "#bfb8ad",
    // image: "/products/silk-scarf.jpg",
  },
  {
    id: "leather-belt",
    name: "Leather Belt",
    price: 150,
    color: "#e2dcd3",
    // image: "/products/leather-belt.jpg",
  },
  {
    id: "straw-bucket",
    name: "Straw Bucket Bag",
    price: 360,
    color: "#d6cfc4",
    // image: "/products/straw-bucket.jpg",
  },
  {
    id: "cotton-shirt",
    name: "Cotton Shirt",
    price: 210,
    color: "#ebe7e0",
    // image: "/products/cotton-shirt.jpg",
  },
];
