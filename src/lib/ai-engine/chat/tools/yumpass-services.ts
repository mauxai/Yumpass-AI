import { z } from "zod";
import { tool } from "ai";

interface YumpassStayOption {
  id: string;
  name: string;
  location: string;
  category: "Resort" | "Eco-Lodge" | "Homestay" | "Hotel";
  rating: number;
  startingPrice: string;
  amenities: string[];
  description: string;
  bookingUrl: string;
}

const YUMPASS_STAYS_DIRECTORY: YumpassStayOption[] = [
  {
    id: "stay-kaziranga-1",
    name: "Kaziranga Wild Orchid Eco Resort",
    location: "Kohora, Kaziranga National Park",
    category: "Resort",
    rating: 4.8,
    startingPrice: "₹3,500 / night",
    amenities: ["Jeep Safari Booking Assistance", "Traditional Assamese Restaurant", "Free WiFi", "Campfire"],
    description: "Nestled right beside Central Safari Zone (Kohora). Offers authentic Assamese thalis and licensed naturalist guides.",
    bookingUrl: "https://yumpass.com/stays/kaziranga-wild-orchid",
  },
  {
    id: "stay-majuli-1",
    name: "Majuli Riverfront Bamboo Eco-Cottages",
    location: "Garmur, Majuli",
    category: "Eco-Lodge",
    rating: 4.7,
    startingPrice: "₹1,800 / night",
    amenities: ["Bicycle Rental", "Satra Guided Tours", "Mishing Tribal Cuisine", "River View"],
    description: "Authentic Chang Ghar (elevated bamboo stilt house) experience overlooking the Brahmaputra backwaters.",
    bookingUrl: "https://yumpass.com/stays/majuli-bamboo-cottages",
  },
  {
    id: "stay-guwahati-1",
    name: "Brahmaputra Grand Boutique Hotel",
    location: "Uzan Bazar, Guwahati",
    category: "Hotel",
    rating: 4.9,
    startingPrice: "₹4,200 / night",
    amenities: ["Riverfront View", "Airport Shuttle", "Kamakhya Darshan Desk", "Rooftop Cafe"],
    description: "Located near Umananda Ghat and Guwahati Planetarium with riverfront sunset dining.",
    bookingUrl: "https://yumpass.com/stays/brahmaputra-grand-guwahati",
  },
  {
    id: "stay-haflong-1",
    name: "Dima View Hilltop Homestay",
    location: "Haflong Hill Top, Dima Hasao",
    category: "Homestay",
    rating: 4.6,
    startingPrice: "₹2,200 / night",
    amenities: ["Mountain Panoramas", "Jatinga Nature Walk", "Homecooked Dimasa Cuisine", "Trekking Guide"],
    description: "Scenic homestay nestled in Haflong hills with peaceful cloud views and trekking trails.",
    bookingUrl: "https://yumpass.com/stays/dima-view-haflong",
  },
  {
    id: "stay-manas-1",
    name: "Manas Jungle Whispers Camp",
    location: "Barpeta Road, Manas National Park",
    category: "Resort",
    rating: 4.8,
    startingPrice: "₹3,800 / night",
    amenities: ["Tiger Reserve Safari", "Bodo Cultural Dance", "Bird Watching Walks", "River Rafting"],
    description: "Eco-resort adjacent to Manas Tiger Reserve offering jungle walks and cultural evenings.",
    bookingUrl: "https://yumpass.com/stays/manas-jungle-whispers",
  },
];

const yumpassServicesSchema = z.object({
  location: z
    .string()
    .describe("Target destination in Assam (e.g. Kaziranga, Majuli, Guwahati, Haflong, Manas)"),
  guests: z.number().optional().default(2).describe("Number of travelers/guests"),
  category: z
    .enum(["All", "Resort", "Eco-Lodge", "Homestay", "Hotel"])
    .optional()
    .default("All")
    .describe("Preferred type of stay"),
});

export const yumpassServicesTool = tool({
  description:
    "Searches Yumpass verified stays, hotels, eco-lodges, homestays, and tour packages across Assam (Kaziranga, Majuli, Guwahati, Haflong, Manas).",
  inputSchema: yumpassServicesSchema,
  execute: async ({
    location,
    guests = 2,
    category = "All",
  }: {
    location: string;
    guests?: number;
    category?: "All" | "Resort" | "Eco-Lodge" | "Homestay" | "Hotel";
  }) => {
    const locLower = location.toLowerCase();

    const matches = YUMPASS_STAYS_DIRECTORY.filter((stay) => {
      const matchLoc =
        stay.location.toLowerCase().includes(locLower) ||
        stay.name.toLowerCase().includes(locLower);
      const matchCat = category === "All" || stay.category === category;
      return matchLoc && matchCat;
    });

    const results = matches.length > 0 ? matches : YUMPASS_STAYS_DIRECTORY.slice(0, 3);

    return {
      searchedLocation: location,
      guests,
      found: results.length,
      stays: results,
      citations: results.map((r) => ({
        title: `${r.name} (${r.category}) - Yumpass Stays`,
        url: r.bookingUrl,
      })),
    };
  },
});
