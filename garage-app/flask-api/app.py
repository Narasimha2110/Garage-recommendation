from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import MinMaxScaler

app = Flask(__name__)
CORS(app)

def build_knn_model(garages):
    """Build KNN model from garage data"""
    features = []
    for g in garages:
        features.append([
            float(g.get("lat", 0)),
            float(g.get("lng", 0)),
            float(g.get("rating", 0)),
            float(g.get("priceRange", {}).get("min", 0)),
            float(g.get("avgRepairTime", 0))
        ])

    features = np.array(features)

    # Normalize features
    scaler = MinMaxScaler()
    features_scaled = scaler.fit_transform(features)

    # Build KNN model
    knn = NearestNeighbors(n_neighbors=min(5, len(garages)), metric="euclidean")
    knn.fit(features_scaled)

    return knn, scaler

@app.route("/recommend", methods=["POST"])
def recommend():
    try:
        data = request.json
        garages = data.get("garages", [])
        user_lat = float(data.get("userLat", 12.9716))
        user_lng = float(data.get("userLng", 77.5946))
        priority = data.get("priority", "recommended")

        if not garages:
            return jsonify({"error": "No garages provided"}), 400

        # Build KNN model
        knn, scaler = build_knn_model(garages)

        # User query point
        # Use average rating and price as neutral values
        avg_rating = np.mean([g.get("rating", 0) for g in garages])
        avg_price = np.mean([g.get("priceRange", {}).get("min", 0) for g in garages])
        avg_time = np.mean([g.get("avgRepairTime", 0) for g in garages])

        user_point = np.array([[
            user_lat,
            user_lng,
            avg_rating,
            avg_price,
            avg_time
        ]])

        user_point_scaled = scaler.transform(user_point)

        # Get KNN recommendations
        distances, indices = knn.kneighbors(user_point_scaled)

        # Build recommended list
        recommended = []
        for i, idx in enumerate(indices[0]):
            garage = garages[idx].copy()
            garage["knnScore"] = round(1 / (1 + distances[0][i]), 4)
            garage["knnRank"] = i + 1

            # Calculate distance in km
            lat1, lng1 = user_lat, user_lng
            lat2, lng2 = float(garage["lat"]), float(garage["lng"])
            R = 6371
            dlat = np.radians(lat2 - lat1)
            dlng = np.radians(lng2 - lng1)
            a = np.sin(dlat/2)**2 + np.cos(np.radians(lat1)) * np.cos(np.radians(lat2)) * np.sin(dlng/2)**2
            garage["distance"] = round(R * 2 * np.arctan2(np.sqrt(a), np.sqrt(1-a)), 2)

            recommended.append(garage)

        # Sort based on priority
        if priority == "rating":
            recommended.sort(key=lambda x: x.get("rating", 0), reverse=True)
        elif priority == "cost":
            recommended.sort(key=lambda x: x.get("priceRange", {}).get("min", 0))
        elif priority == "distance":
            recommended.sort(key=lambda x: x.get("distance", 0))
        else:
            recommended.sort(key=lambda x: x.get("knnScore", 0), reverse=True)

        return jsonify({
            "recommended": recommended,
            "total": len(recommended)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "KNN API is running ✅"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)