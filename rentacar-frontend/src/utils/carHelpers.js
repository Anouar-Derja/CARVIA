export function getCarImage(vehicleOrBooking) {
  // 1. Extract vehicle object safely
  const vehicle = vehicleOrBooking?.vehicle || vehicleOrBooking?.Vehicle || vehicleOrBooking;
  
  if (!vehicle) return '/images/default-car.png';

  // 2. Extract potential image properties
  const customUrl = vehicle.imageUrl || vehicle.ImageUrl || vehicle.image || vehicle.Image;

  if (customUrl && typeof customUrl === 'string' && customUrl.trim() !== '') {
    const cleanUrl = customUrl.trim();

    // If it's already a full absolute HTTP/HTTPS URL or Base64 string, return directly
    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://') || cleanUrl.startsWith('data:image')) {
      return cleanUrl;
    }

    // If it's a relative path stored in SQL (e.g., "/uploads/car.png" or "images/bmw.jpg")
    // Prefix with your ASP.NET Core backend base address
    const API_BASE_ORIGIN = "http://localhost:65034";
    return cleanUrl.startsWith('/') ? `${API_BASE_ORIGIN}${cleanUrl}` : `${API_BASE_ORIGIN}/${cleanUrl}`;
  }

  // 3. Fallback logic based on Make/Model if no database image is set
  const rawMake = vehicle.make || vehicle.Make || '';
  const rawModel = vehicle.model || vehicle.Model || '';
  const make = typeof rawMake === 'string' ? rawMake.toLowerCase().trim() : '';
  const model = typeof rawModel === 'string' ? rawModel.toLowerCase().trim() : '';

  if (make.includes('toyota')) return '/images/toyota.png';
  if (make.includes('bugatti')) return '/images/bugatti.png';

  return '/images/default-car.png';
}
export function isElectricVehicle(make = "", model = "") {
  const fullString = `${make} ${model}`.toLowerCase();

  // Known EV models and keywords
  const evKeywords = [
    "tesla", "taycan", "e-tron", "etron", "ioniq", "ev6", "ev9", 
    "i4", "ix", "eqs", "eqe", "eqb", "eqc", "polestar", "lucid", 
    "rivian", "byd", "id.4", "id.3", "leaf", "mach-e", "zoe"
  ];

  return evKeywords.some(keyword => fullString.includes(keyword));
}

export function formatTransmission(car) {
if (!car) return "Automatic";

  const vehicle = car.vehicle || car.Vehicle || car;

  const rawTrans =
    vehicle.transmission ??
    vehicle.Transmission ??
    vehicle.trans ??
    vehicle.Trans ??
    vehicle.gearbox ??
    vehicle.Gearbox ??
    vehicle.transmissionType ??
    vehicle.TransmissionType;

  // If the backend already provides a transmission, use it
  if (rawTrans) {
    if (typeof rawTrans === "number") {
      return rawTrans === 1 ? "Manual" : "Automatic";
    }

    const lower = rawTrans.toString().toLowerCase();

    if (lower.includes("manual")) return "Manual";
    if (lower.includes("automatic")) return "Automatic";
    if (lower.includes("electric")) return "Electric";

    return rawTrans;
  }

  // Detect EVs by make/model if no transmission exists
  const make = (vehicle.make || vehicle.Make || "").toLowerCase();
  const model = (vehicle.model || vehicle.Model || "").toLowerCase();
  const type = (vehicle.type || vehicle.Type || "").toLowerCase();

  const evKeywords = [
    "tesla", "taycan", "e-tron", "etron", "ioniq",
    "ev6", "ev9", "id.3", "id.4", "i4", "ix",
    "eqc", "eqe", "eqs", "eqb", "leaf",
    "lucid", "rivian", "polestar", "mach-e", "zoe"
  ];

  const full = `${make} ${model} ${type}`;

  if (evKeywords.some(k => full.includes(k))) {
    return "Electric";
  }

  // Default if nothing else matches
  return "Manual";
}

