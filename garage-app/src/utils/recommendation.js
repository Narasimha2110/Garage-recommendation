export function recommendGarages(garages, userLat, userLng) {
  return garages
    .map((garage) => {
      const distance = getDistance(userLat, userLng, garage.lat, garage.lng);
      const distanceScore = 1 / (distance + 0.1);
      const ratingScore = garage.rating / 5;
      const costScore = 1 / (garage.priceRange.min + 1);
      const totalScore = distanceScore * 0.4 + ratingScore * 0.4 + costScore * 0.2;
      return { ...garage, distance, totalScore };
    })
    .sort((a, b) => b.totalScore - a.totalScore);
}

function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}