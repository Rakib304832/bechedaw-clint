import type { AdminUser, Category, Listing, Order, Review, SellerApplication } from "./types";

export const categories: Category[] = [
  { id: "c1", name: "Electronics", description: "Phones, laptops, gadgets & more", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=1200&auto=format&fit=crop", count: 128 },
  { id: "c2", name: "Furniture", description: "Sofas, tables, home essentials", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1200&auto=format&fit=crop", count: 84 },
  { id: "c3", name: "Vehicles", description: "Cars, bikes & accessories", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop", count: 52 },
  { id: "c4", name: "Books", description: "Textbooks, novels & study materials", image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop", count: 210 },
  { id: "c5", name: "Fashion", description: "Clothing, shoes & accessories", image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1200&auto=format&fit=crop", count: 167 },
  { id: "c6", name: "Home Appliances", description: "Kitchen & home electronics", image: "https://images.unsplash.com/photo-1556911220-bffba0dcb6e7?q=80&w=1200&auto=format&fit=crop", count: 73 },
];

export const listings: Listing[] = [
  {
    id: "l1",
    title: "iPhone 13 Pro (128GB) - Graphite",
    description: "Well maintained iPhone 13 Pro with original box and charger. Battery health 89%. No scratches on screen, minor wear on sides. Selling because I upgraded.",
    price: 62000,
    originalPrice: 120000,
    category: "Electronics",
    categoryId: "c1",
    condition: "Used",
    location: "Dhaka, Mirpur",
    sellerName: "Rahim Uddin",
    sellerRating: 4.8,
    sellerVerified: true,
    images: [
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: true,
    views: 342,
    postedAt: "2026-12-18",
  },
  {
    id: "l2",
    title: "Minimalist Oak Study Desk",
    description: "Solid oak study desk, perfect for home office. 120cm x 60cm. Barely used for 6 months. Pick up from Dhanmondi.",
    price: 8500,
    originalPrice: 15000,
    category: "Furniture",
    categoryId: "c2",
    condition: "Like New",
    location: "Dhaka, Dhanmondi",
    sellerName: "Nusrat Jahan",
    sellerRating: 4.9,
    sellerVerified: true,
    images: [
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: true,
    views: 128,
    postedAt: "2026-12-17",
  },
  {
    id: "l3",
    title: "Yamaha FZS V3 - 2022 Model",
    description: "Single owner, all papers up to date. 12,000 km driven. Regular servicing at Yamaha service center. Engine in excellent condition.",
    price: 185000,
    originalPrice: 260000,
    category: "Vehicles",
    categoryId: "c3",
    condition: "Used",
    location: "Chattogram",
    sellerName: "Tanvir Hasan",
    sellerRating: 4.6,
    sellerVerified: true,
    images: [
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: true,
    views: 560,
    postedAt: "2026-12-15",
  },
  {
    id: "l4",
    title: "Sony WH-1000XM4 Noise Cancelling Headphones",
    description: "Premium noise cancelling headphones. Includes original case and cable. Battery lasts 30 hours. Like new condition.",
    price: 18500,
    originalPrice: 32000,
    category: "Electronics",
    categoryId: "c1",
    condition: "Like New",
    location: "Dhaka, Uttara",
    sellerName: "Sadia Akter",
    sellerRating: 5.0,
    sellerVerified: true,
    images: [
      "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: false,
    views: 210,
    postedAt: "2026-12-19",
  },
  {
    id: "l5",
    title: "Complete CSE Textbook Bundle (10 Books)",
    description: "Collection of CSE textbooks including DSA, Algorithms, DBMS, OS, Networking. All in good readable condition with minimal highlighting.",
    price: 3200,
    originalPrice: 9000,
    category: "Books",
    categoryId: "c4",
    condition: "Used",
    location: "Dhaka, Badda",
    sellerName: "Mehedi Hasan",
    sellerRating: 4.7,
    sellerVerified: false,
    images: [
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: false,
    views: 95,
    postedAt: "2026-12-20",
  },
  {
    id: "l6",
    title: "Canon EOS M50 Mirrorless Camera",
    description: "Great for vlogging and photography. Comes with 15-45mm lens, battery, charger, and 64GB SD card. Shutter count under 5000.",
    price: 45000,
    originalPrice: 75000,
    category: "Electronics",
    categoryId: "c1",
    condition: "Used",
    location: "Sylhet",
    sellerName: "Arif Chowdhury",
    sellerRating: 4.5,
    sellerVerified: true,
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: true,
    views: 178,
    postedAt: "2026-12-16",
  },
  {
    id: "l7",
    title: "Men's Leather Jacket (Size L)",
    description: "Genuine leather jacket, worn only twice. Classic brown color. Perfect for winter.",
    price: 4200,
    originalPrice: 9500,
    category: "Fashion",
    categoryId: "c5",
    condition: "Like New",
    location: "Dhaka, Banani",
    sellerName: "Fahim Ahmed",
    sellerRating: 4.4,
    sellerVerified: true,
    images: [
      "https://images.unsplash.com/photo-1520975958225-5f5f6f6f3a0a?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: false,
    views: 64,
    postedAt: "2026-12-14",
  },
  {
    id: "l8",
    title: "Philips Air Fryer (4.1L)",
    description: "Healthy cooking made easy. Used for 8 months, works perfectly. Clean and ready to use.",
    price: 7500,
    originalPrice: 14000,
    category: "Home Appliances",
    categoryId: "c6",
    condition: "Used",
    location: "Dhaka, Mohammadpur",
    sellerName: "Nadia Islam",
    sellerRating: 4.8,
    sellerVerified: true,
    images: [
      "https://images.unsplash.com/photo-1648737963503-1a26da876aca?q=80&w=1200&auto=format&fit=crop",
    ],
    status: "active",
    isFeatured: false,
    views: 88,
    postedAt: "2026-12-12",
  },
];

export const featuredListings = listings.filter((l) => l.isFeatured).slice(0, 4);

export const mockOrders: Order[] = [
  { id: "ORD-1001", listingTitle: "Sony WH-1000XM4 Noise Cancelling Headphones", listingImage: listings[3].images[0], amount: 18500, status: "delivered", paymentStatus: "paid", date: "2026-12-10", sellerName: "Sadia Akter", buyerName: "Rakib Hossain" },
  { id: "ORD-1002", listingTitle: "Minimalist Oak Study Desk", listingImage: listings[1].images[0], amount: 8500, status: "shipped", paymentStatus: "paid", date: "2026-12-18", sellerName: "Nusrat Jahan", buyerName: "Rakib Hossain" },
  { id: "ORD-1003", listingTitle: "Complete CSE Textbook Bundle (10 Books)", listingImage: listings[4].images[0], amount: 3200, status: "pending", paymentStatus: "pending", date: "2026-12-20", sellerName: "Mehedi Hasan", buyerName: "Rakib Hossain" },
];

export const mockReviews: Review[] = [
  { id: "r1", orderId: "ORD-1001", listingTitle: "Sony WH-1000XM4 Noise Cancelling Headphones", reviewerName: "Rakib Hossain", rating: 5, comment: "Exactly as described. Great seller and fast delivery!", date: "2026-12-12" },
  { id: "r2", orderId: "ORD-0980", listingTitle: "Logitech MX Master 3", reviewerName: "Amina Khatun", rating: 4, comment: "Good condition, minor scratch but works perfectly.", date: "2026-12-05" },
];

export const sellerApplications: SellerApplication[] = [
  { id: "sa1", userName: "Karim Sheikh", email: "karim@example.com", businessName: "Karim's Gadgets", businessDescription: "Selling used phones and laptops in Dhaka.", status: "pending", submittedAt: "2026-12-20" },
  { id: "sa2", userName: "Lamia Rahman", email: "lamia@example.com", businessName: "Lamia Home Decor", businessDescription: "Pre-owned furniture and home items.", status: "pending", submittedAt: "2026-12-19" },
  { id: "sa3", userName: "Sabbir Ahmed", email: "sabbir@example.com", businessName: "Sabbir Books", businessDescription: "Second-hand academic books.", status: "approved", submittedAt: "2026-12-10" },
];

export const mockUsers: AdminUser[] = [
  { id: "u1", name: "Rakib Hossain", email: "rakib@example.com", role: "user", status: "active", joinedAt: "2026-09-12", orders: 8 },
  { id: "u2", name: "Rahim Uddin", email: "rahim@example.com", role: "seller", status: "active", joinedAt: "2026-08-03", orders: 42 },
  { id: "u3", name: "Nusrat Jahan", email: "nusrat@example.com", role: "seller", status: "active", joinedAt: "2026-07-21", orders: 31 },
  { id: "u4", name: "Karim Sheikh", email: "karim@example.com", role: "user", status: "active", joinedAt: "2026-10-05", orders: 3 },
  { id: "u5", name: "Lamia Rahman", email: "lamia@example.com", role: "seller", status: "suspended", joinedAt: "2026-11-14", orders: 0 },
  { id: "u6", name: "Sadia Akter", email: "sadia@example.com", role: "seller", status: "active", joinedAt: "2026-06-30", orders: 57 },
  { id: "u7", name: "Admin User", email: "admin@bechedaw.com", role: "admin", status: "active", joinedAt: "2026-01-10", orders: 0 },
  { id: "u8", name: "Tanvir Hasan", email: "tanvir@example.com", role: "seller", status: "active", joinedAt: "2026-09-27", orders: 19 },
];

export const stats = {
  admin: {
    totalUsers: 1248,
    totalListings: 356,
    pendingListings: 18,
    totalRevenue: 2845000,
    pendingSellerApplications: 7,
    ordersThisMonth: 142,
  },
  seller: {
    activeListings: 12,
    soldItems: 34,
    totalRevenue: 186000,
    pendingOrders: 3,
    viewsThisMonth: 1240,
  },
  user: {
    totalOrders: 8,
    totalSpent: 45200,
    wishlistCount: 5,
    reviewsGiven: 3,
  },
};

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

export function getListingById(id: string): Listing | undefined {
  return listings.find((l) => l.id === id);
}
