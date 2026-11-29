export type KundliPlace = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  zone: string;
};

export const KUNDLI_PLACES: KundliPlace[] = [
  { id: 'ahmedabad', name: 'Ahmedabad', lat: 23.0225, lon: 72.5714, zone: 'Asia/Kolkata' },
  { id: 'bengaluru', name: 'Bengaluru', lat: 12.9716, lon: 77.5946, zone: 'Asia/Kolkata' },
  { id: 'bhopal', name: 'Bhopal', lat: 23.2599, lon: 77.4126, zone: 'Asia/Kolkata' },
  { id: 'chandigarh', name: 'Chandigarh', lat: 30.7333, lon: 76.7794, zone: 'Asia/Kolkata' },
  { id: 'chennai', name: 'Chennai', lat: 13.0827, lon: 80.2707, zone: 'Asia/Kolkata' },
  { id: 'delhi', name: 'New Delhi', lat: 28.6139, lon: 77.209, zone: 'Asia/Kolkata' },
  { id: 'guwahati', name: 'Guwahati', lat: 26.1445, lon: 91.7362, zone: 'Asia/Kolkata' },
  { id: 'hyderabad', name: 'Hyderabad', lat: 17.385, lon: 78.4867, zone: 'Asia/Kolkata' },
  { id: 'jaipur', name: 'Jaipur', lat: 26.9124, lon: 75.7873, zone: 'Asia/Kolkata' },
  { id: 'kochi', name: 'Kochi', lat: 9.9312, lon: 76.2673, zone: 'Asia/Kolkata' },
  { id: 'kolkata', name: 'Kolkata', lat: 22.5726, lon: 88.3639, zone: 'Asia/Kolkata' },
  { id: 'lucknow', name: 'Lucknow', lat: 26.8467, lon: 80.9462, zone: 'Asia/Kolkata' },
  { id: 'mumbai', name: 'Mumbai', lat: 19.076, lon: 72.8777, zone: 'Asia/Kolkata' },
  { id: 'patna', name: 'Patna', lat: 25.5941, lon: 85.1376, zone: 'Asia/Kolkata' },
  { id: 'pune', name: 'Pune', lat: 18.5204, lon: 73.8567, zone: 'Asia/Kolkata' },
  { id: 'surat', name: 'Surat', lat: 21.1702, lon: 72.8311, zone: 'Asia/Kolkata' },
  { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', lat: 8.5241, lon: 76.9366, zone: 'Asia/Kolkata' },
  { id: 'varanasi', name: 'Varanasi', lat: 25.3176, lon: 82.9739, zone: 'Asia/Kolkata' }
];

const MAX_RESULTS = 8;

export function searchPlaces(places: KundliPlace[], query: string): KundliPlace[] {
  const needle = query.trim().toLocaleLowerCase();
  return places
    .map((place, index) => {
      const name = place.name.toLocaleLowerCase();
      const rank = !needle ? 0 : name.startsWith(needle) ? 1 : name.includes(needle) ? 2 : -1;
      return { place, index, rank };
    })
    .filter((entry) => entry.rank >= 0)
    .sort((left, right) => left.rank - right.rank || left.index - right.index)
    .slice(0, MAX_RESULTS)
    .map((entry) => entry.place);
}
