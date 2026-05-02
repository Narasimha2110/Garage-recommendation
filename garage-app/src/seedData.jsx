import { collection, addDoc } from "firebase/firestore";
import { db } from "./firebase/config";

const garages = [
  {
    name: "SpeedFix Motors",
    address: "MG Road, Bengaluru",
    lat: 12.9716,
    lng: 77.5946,
    rating: 4.5,
    totalReviews: 120,
    avgRepairTime: 2,
    services: ["Oil Change", "Brake Repair", "Engine Check"],
    priceRange: { min: 500, max: 3000 }
  },
  {
    name: "Quick Garage",
    address: "Koramangala, Bengaluru",
    lat: 12.9352,
    lng: 77.6245,
    rating: 4.2,
    totalReviews: 85,
    avgRepairTime: 3,
    services: ["Tyre Change", "Battery Replacement", "AC Repair"],
    priceRange: { min: 300, max: 2500 }
  },
  {
    name: "AutoCare Pro",
    address: "Indiranagar, Bengaluru",
    lat: 12.9784,
    lng: 77.6408,
    rating: 4.8,
    totalReviews: 200,
    avgRepairTime: 1,
    services: ["Full Service", "Engine Repair", "Oil Change"],
    priceRange: { min: 800, max: 5000 }
  },
  {
    name: "City Motors",
    address: "Whitefield, Bengaluru",
    lat: 12.9698,
    lng: 77.7499,
    rating: 3.9,
    totalReviews: 60,
    avgRepairTime: 4,
    services: ["Denting", "Painting", "Brake Repair"],
    priceRange: { min: 200, max: 4000 }
  },
  {
    name: "Reliable Repairs",
    address: "HSR Layout, Bengaluru",
    lat: 12.9116,
    lng: 77.6389,
    rating: 4.6,
    totalReviews: 150,
    avgRepairTime: 2,
    services: ["Oil Change", "Tyre Change", "Full Service"],
    priceRange: { min: 600, max: 3500 }
  }
];

export async function seedGarages() {
  for (const garage of garages) {
    await addDoc(collection(db, "garages"), garage);
    console.log(`Added: ${garage.name}`);
  }
  console.log("✅ All garages added!");
}