import { useState, useEffect } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* Leaflet fix */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

export default function CreateTask() {
const [savedLocation, setSavedLocation] = useState("Delhi");
  const navigate = useNavigate();
  const { category } = useParams();

  const normalizedCategory =
    category?.toLowerCase().replace(/\s+/g, "-") || "";

  const [step, setStep] = useState(1);
  // 🔥 YAHI ADD KARNA HAI
useEffect(() => {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  if (user?.location) {
    setSavedLocation(user.location);
  }
}, []);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [mapCenter, setMapCenter] = useState([28.6139, 77.2090]);
const [selectedPosition, setSelectedPosition] = useState(null);

/* 🔥 LOCATION → MAP AUTO LOAD */
useEffect(() => {
  if (!savedLocation) return;

  const getCoords = async () => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${savedLocation}`
      );
      const data = await res.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);

        setMapCenter([lat, lon]);

        // 👇 auto pin set
        setSelectedPosition({
          lat: lat,
          lng: lon,
        });

        // 👇 auto fill address
        setFormData((prev) => ({
          ...prev,
          location: savedLocation,
        }));
      }
    } catch (err) {
      console.log(err);
    }
  };

  getCoords();
}, [savedLocation]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    mobile: "",
    location: "",
    reward: 0,          // ⭐ FIXED
    urgency: "Low",
    category: normalizedCategory,
    subCategory: "",
  });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const validateStep = () => {
    let err = {};

    if (step === 1) {
      if (!formData.title) err.title = "Required";
      if (!formData.mobile) err.mobile = "Mobile required";
    }

    if (step === 2) {
      if (!formData.location) err.location = "Address required";
      if (!selectedPosition) err.map = "Select location on map";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    setStep((prev) => prev + 1);
  };

  const prevStep = () => setStep((prev) => prev - 1);

  const submit = async () => {
    if (!selectedPosition) {
      toast.error("Select location on map");
      return;
    }

    setLoading(true);

    try {
      await axios.post("/tasks", {
        ...formData,
        reward: 0,             // ⭐ FIXED
        biddingEnabled: true,  // ⭐ NEW
        coordinates: {
          type: "Point",
          coordinates: [
            selectedPosition.lng,
            selectedPosition.lat,
          ],
        },
      });

      toast.success("Task Created 🚀");
      navigate("/user/my-tasks");
    } catch (err) {

  const msg = err.response?.data?.message;

  if (msg?.includes("Max")) {
    navigate("/limit-reached");
  } else {
    toast.error(msg || "Failed");
  }

}

    setLoading(false);
  };

  const steps = ["Basic Info", "Address", "Pricing", "Review"];

  function LocationMarker() {
    useMapEvents({
      click(e) {
        setSelectedPosition(e.latlng);
      },
    });
    return selectedPosition ? <Marker position={selectedPosition} /> : null;
  }

  return (
    <div className="w-full px-2 md:px-6 py-4">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8 items-start">

        {/* STEPPER */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10">
          {steps.map((label, i) => {
            const s = i + 1;
            return (
              <div key={s} className="flex gap-4 mb-10 items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg
                  ${
                    step > s
                      ? "bg-green-500 text-white"
                      : step === s
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {step > s ? <Check size={18} /> : s}
                </div>

                <span
                  className={`text-lg ${
                    step === s
                      ? "font-semibold text-indigo-600"
                      : "text-gray-600"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* FORM */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md p-8">

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ duration: 0.3 }}
            >

              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-6">
                  <input name="title" placeholder="Task Title"
                    onChange={handleChange}
                    className="w-full border p-3 rounded-xl"/>
                  <input name="mobile" placeholder="Mobile"
                    onChange={handleChange}
                    className="w-full border p-3 rounded-xl"/>
                  <textarea name="description" placeholder="Describe issue"
                    onChange={handleChange}
                    className="w-full border p-3 rounded-xl"/>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-6">
                  <input
  name="location"
  value={formData.location}
  onChange={handleChange}
  placeholder="Address"
  className="w-full border p-3 rounded-xl"
/>

                  <div className="h-72 rounded-xl overflow-hidden border">
                    <MapContainer center={mapCenter} zoom={13}
                      style={{ height: "100%", width: "100%" }}>
                      <TileLayer
                        attribution="&copy; OpenStreetMap"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <LocationMarker />
                    </MapContainer>
                  </div>
                </div>
              )}

              {/* ⭐ STEP 3 FIXED */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="bg-indigo-50 p-4 rounded-xl text-sm text-indigo-700">
                    Final price will be decided after technicians send quotes.
                  </div>

                  <select
                    name="urgency"
                    onChange={handleChange}
                    className="w-full border p-3 rounded-xl"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold">Review</h2>
                  <p>{formData.title}</p>
                  <p>{formData.location}</p>
                  <p>{formData.description}</p>
                  <p>{formData.urgency}</p>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between mt-12">
            {step > 1 ? (
              <button onClick={prevStep} className="bg-gray-200 px-6 py-3 rounded-xl">
                Back
              </button>
            ) : <div />}

            {step < 4 ? (
              <button
                onClick={nextStep}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={submit}
                className="bg-green-600 text-white px-8 py-3 rounded-xl"
              >
                {loading ? "Submitting..." : "Confirm"}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}