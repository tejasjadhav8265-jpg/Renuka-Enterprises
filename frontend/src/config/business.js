/**
 * Central business-identity config. In Phase 9 this moves into the admin
 * dashboard (backed by a BusinessSettings model) so the owner can edit it
 * without touching code. Until then, this one file is the single place to
 * update name/address/contact details — no component should hardcode them.
 */
export const business = {
  name: "Renuka Enterprises",
  tagline: "Inverters • Batteries • Solar Solutions",
  owner: {
    name: "Shivaji Jadhav",
    title: "Founder & Proprietor",
    photo: "/images/owner-shivaji-jadhav.webp",
    bio:
      "Shivaji Jadhav founded Renuka Enterprises in 1998, building it into a " +
      "trusted name for home power backup and solar solutions across Nashik. " +
      "With decades of hands-on experience, he and his team help customers " +
      "choose, install and maintain the right inverter, battery or solar " +
      "system for their home.",
  },
  established: 1998,
  address: {
    line1: "532, Sarda Cir, Shingada Talav, Koknipura",
    city: "Nashik",
    state: "Maharashtra",
    pincode: "422001",
    country: "India",
  },
  phones: ["9860382531", "9421992123"],
  email: null, // not yet available — set once the business email exists
  serviceArea: "Nashik, Maharashtra",
  brandsCarried: ["Luminous", "Exide", "Amaron", "Microtek", "Livguard"],
};
