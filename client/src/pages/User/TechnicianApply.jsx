import { useState } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  MapPin,
  Briefcase,
  Landmark,
  CreditCard,
  UploadCloud,
  ShieldCheck
} from "lucide-react";

export default function TechnicianApply() {

  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const coreServices = [
    "electrician","plumber","repair","vehicle",
    "tech","outdoor","carpenter","painter","cctv"
  ];

  const subCategoryOptions = {
    repair:["AC Repair","RO Repair","Fridge","Washing Machine","TV"],
    vehicle:["Bike","Car","Puncture"],
    tech:["Mobile","Laptop","WiFi","Smart TV"],
    outdoor:["Gardening","Water Tank Cleaning","Pest Control","Moving & Shifting"]
  };

  const [form, setForm] = useState({
    phone:"",
    address:"",
    city:"",
    state:"",
    pincode:"",
    experience:"",
    serviceRadius:"",
    chargesType:"per_visit",
    bio:"",
    availability:"full_time",
    coreSkills:[],
    subSkills:[],
    bankName:"",
    accountNumber:"",
    ifsc:"",
    idType:"",
    idNumber:"",
    documents:[],
    profilePhoto:null
  });

  const progress = (step / 5) * 100;

  const handleChange=e=>{
    setForm({...form,[e.target.name]:e.target.value});
  };

  const toggleSkill=(field,value)=>{
    const updated=form[field].includes(value)
      ? form[field].filter(v=>v!==value)
      : [...form[field],value];
    setForm({...form,[field]:updated});
  };

  const handleFileUpload=e=>{
    setForm({...form,documents:Array.from(e.target.files)});
  };

  const handleProfilePhoto=e=>{
    setForm({...form,profilePhoto:e.target.files[0]});
  };

  const validateStep=()=>{
  let err={};

  if(step===1){
    if(!form.phone) err.phone="Required";
    if(!form.address) err.address="Required";
    if(!form.city) err.city="Required";
    if(!form.state) err.state="Required";
    if(!form.pincode) err.pincode="Required";
    if(!form.experience) err.experience="Required";
  }

  if(step===2 && form.coreSkills.length===0){
    err.coreSkills="Select at least one service";
  }

  if(step===4){
    if(!form.idType) err.idType="Select ID Type";
    if(!form.idNumber) err.idNumber="Enter ID Number";
  }

  setErrors(err);
  return Object.keys(err).length===0;
};

  const nextStep=()=>{
    if(!validateStep()) return;
    if(step<5) setStep(step+1);
  };

  const prevStep=()=>{
    if(step>1) setStep(step-1);
  };

  const handleSubmit=async()=>{
    setLoading(true);
    try{
      const payload={
        ...form,
        skills:[...form.coreSkills,...form.subSkills],
        documents:form.documents.map(f=>f.name),
        profilePhoto:form.profilePhoto?.name || null
      };

      await axios.post("/technician-request/apply",payload);

      toast.success("Application Submitted 🚀");
      navigate("/technician-success");

    }catch(err){
      toast.error(err.response?.data?.message || "Failed");
    }finally{
      setLoading(false);
    }
  };

  return(
  <div className="w-full p-6 md:p-10">

    <div className="w-full max-w-7xl bg-white/70 backdrop-blur-3xl rounded-3xl shadow-[0_30px_80px_rgba(0,0,0,0.08)] overflow-hidden">

      <div className="h-1 bg-gray-200">
        <motion.div
          animate={{width:`${progress}%`}}
          className="h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
        />
      </div>

      <div className="grid md:grid-cols-[280px_1fr]">

        <div className="hidden md:flex flex-col justify-between p-10 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
          <ShieldCheck size={42}/>
          <div className="space-y-6 mt-10">
            {[1,2,3,4,5].map(n=>(
              <div key={n} className={`flex items-center gap-3 ${step===n?"font-bold":""}`}>
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  {n}
                </div>
                Step {n}
              </div>
            ))}
          </div>
          <p className="text-xs opacity-70">Secure Verification</p>
        </div>

        <div className="p-14">

          <AnimatePresence mode="wait">
          <motion.div key={step}
            initial={{opacity:0,y:20}}
            animate={{opacity:1,y:0}}
            exit={{opacity:0}}
          >

          {/* STEP 1 */}
          {step===1 &&(
            <>
            <Title>Personal Info</Title>
            <Grid>
              <PremiumInput icon={Phone} name="phone" placeholder="Phone"
                value={form.phone} onChange={handleChange} error={errors.phone}/>
              <PremiumInput icon={MapPin} name="address" placeholder="Address"
                value={form.address} onChange={handleChange} error={errors.address}/>
              <PremiumInput icon={MapPin} name="city" placeholder="City"
                value={form.city} onChange={handleChange} error={errors.city}/>
              <PremiumInput icon={MapPin} name="state" placeholder="State"
                value={form.state} onChange={handleChange} error={errors.state}/>
              <PremiumInput icon={MapPin} name="pincode" placeholder="Pincode"
                value={form.pincode} onChange={handleChange} error={errors.pincode}/>
              <PremiumInput icon={Briefcase} name="experience" placeholder="Experience Years"
                value={form.experience} onChange={handleChange} error={errors.experience}/>
              <PremiumInput icon={Briefcase} name="serviceRadius" placeholder="Service Radius KM"
                value={form.serviceRadius} onChange={handleChange}/>
            </Grid>
            </>
          )}

          {/* STEP 2 */}
          {/* STEP 2 */}
{step===2 &&(
  <>
    <Title>Select Services</Title>

    {/* Core Services */}
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {coreServices.map(service=>(
        <PremiumCard
          key={service}
          label={service}
          active={form.coreSkills.includes(service)}
          onClick={()=>toggleSkill("coreSkills",service)}
        />
      ))}
    </div>

    {/* ⭐ Sub Categories / Specialization */}
    {form.coreSkills.map(core=>(
      subCategoryOptions[core] &&(
        <div key={core} className="mt-8">
          <h4 className="font-semibold mb-4 text-gray-700">
            {core} Specialization
          </h4>

          <div className="flex flex-wrap gap-3">
            {subCategoryOptions[core].map(sub=>(
              <PremiumChip
                key={sub}
                label={sub}
                active={form.subSkills.includes(sub)}
                onClick={()=>toggleSkill("subSkills",sub)}
              />
            ))}
          </div>
        </div>
      )
    ))}

    {/* Error */}
    {errors.coreSkills && (
      <p className="text-red-500 mt-4">
        {errors.coreSkills}
      </p>
    )}
  </>
)}

          {/* STEP 3 */}
          {step===3 &&(
            <>
            <Title>Bank & Work Info</Title>
            <Grid>
              <PremiumInput icon={Landmark} name="bankName"
                placeholder="Bank Name"
                value={form.bankName}
                onChange={handleChange}/>
              <PremiumInput icon={CreditCard} name="accountNumber"
                placeholder="Account Number"
                value={form.accountNumber}
                onChange={handleChange}/>
              <PremiumInput icon={CreditCard} name="ifsc"
                placeholder="IFSC"
                value={form.ifsc}
                onChange={handleChange}/>

              <select
                name="chargesType"
                value={form.chargesType}
                onChange={handleChange}
                className="w-full p-4 rounded-xl bg-white/80 border border-gray-200 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="per_visit">Charge Per Visit</option>
                <option value="per_hour">Charge Per Hour</option>
              </select>

              <select
                name="availability"
                value={form.availability}
                onChange={handleChange}
                className="w-full p-4 rounded-xl bg-white/80 border border-gray-200 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
              </select>

              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Short Bio"
                className="w-full p-4 rounded-xl bg-white/80 border border-gray-200 focus:ring-4 focus:ring-indigo-100 md:col-span-2"
              />
            </Grid>
            </>
          )}

          {/* STEP 4 */}
          {step===4 &&(
            <>
            <Title>Verification</Title>

           <div className="space-y-3">

<label className="text-sm font-semibold text-gray-600">
Select ID Proof
</label>

<div className="grid grid-cols-1 md:grid-cols-3 gap-4">

{/* AADHAR */}
<div
onClick={()=>setForm({...form,idType:"Aadhar"})}
className={`
cursor-pointer
p-4
rounded-2xl
border
transition-all
duration-300
flex flex-col items-center gap-2
shadow-sm
hover:shadow-lg
hover:-translate-y-1
relative
overflow-hidden
${
form.idType==="Aadhar"
? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-transparent shadow-xl scale-105"
: "bg-white border-gray-200"
}
`}
>
<span className="text-2xl">🪪</span>
<p className="font-semibold">Aadhar Card</p>
</div>

{/* PAN */}
<div
onClick={()=>setForm({...form,idType:"PAN"})}
className={`
cursor-pointer
p-4
rounded-2xl
border
transition-all
duration-300
flex flex-col items-center gap-2
shadow-sm
hover:shadow-lg
hover:-translate-y-1
relative
overflow-hidden
${
form.idType==="PAN"
? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-transparent shadow-xl scale-105"
: "bg-white border-gray-200"
}
`}
>
<span className="text-2xl">💳</span>
<p className="font-semibold">PAN Card</p>
</div>

{/* DL */}
<div
onClick={()=>setForm({...form,idType:"Driving License"})}
className={`
cursor-pointer
p-4
rounded-2xl
border
transition-all
duration-300
flex flex-col items-center gap-2
shadow-sm
hover:shadow-lg
hover:-translate-y-1
relative
overflow-hidden
${
form.idType==="Driving License"
? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-transparent shadow-xl scale-105"
: "bg-white border-gray-200"
}
`}
>
<span className="text-2xl">🚗</span>
<p className="font-semibold">Driving License</p>
</div>

</div>

{errors.idType && (
<p className="text-red-500 text-sm">{errors.idType}</p>
)}

</div>

            <PremiumInput icon={CreditCard}
              name="idNumber"
              placeholder="ID Number"
              value={form.idNumber}
              onChange={handleChange}/>

            <div className="grid md:grid-cols-2 gap-6 mt-6">

  {/* Profile Photo */}
  <label className="border-2 border-dashed border-gray-300 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 transition">
    <UploadCloud size={32} className="text-indigo-600 mb-2"/>
    <span className="text-sm text-gray-600">Upload Profile Photo</span>
    <input type="file" hidden onChange={handleProfilePhoto}/>
  </label>

  {/* Documents */}
  <label className="border-2 border-dashed border-gray-300 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 transition">
    <UploadCloud size={32} className="text-indigo-600 mb-2"/>
    <span className="text-sm text-gray-600">Upload Documents</span>
    <input type="file" hidden multiple onChange={handleFileUpload}/>
  </label>

</div>
            </>
          )}
          {/* STEP 5 */}
{/* STEP 5 */}
{step===5 &&(
  <>
    <Title>Review & Submit</Title>

    <div className="bg-gray-50 p-8 rounded-2xl space-y-4">

      <ReviewItem label="Phone" value={form.phone}/>
      <ReviewItem label="Address" value={form.address}/>
      <ReviewItem label="City" value={form.city}/>
      <ReviewItem label="State" value={form.state}/>
      <ReviewItem label="Pincode" value={form.pincode}/>
      <ReviewItem label="Experience" value={form.experience}/>
      <ReviewItem label="Service Radius" value={form.serviceRadius}/>
      <ReviewItem label="Charges Type" value={form.chargesType}/>
      <ReviewItem label="Availability" value={form.availability}/>
      <ReviewItem label="Bio" value={form.bio}/>

      {/* ⭐ Skills */}
      <ReviewItem
        label="Skills"
        value={[...form.coreSkills,...form.subSkills].join(", ")}
      />

      {/* ⭐ Bank */}
      <ReviewItem label="Bank Name" value={form.bankName}/>
      <ReviewItem label="Account Number" value={form.accountNumber}/>
      <ReviewItem label="IFSC" value={form.ifsc}/>

      {/* ⭐ Verification */}
      <ReviewItem label="ID Type" value={form.idType}/>
      <ReviewItem label="ID Number" value={form.idNumber}/>

      {/* ⭐ Files */}
      <ReviewItem
        label="Documents"
        value={form.documents.map(f=>f.name).join(", ")}
      />

      <ReviewItem
        label="Profile Photo"
        value={form.profilePhoto?.name}
      />

    </div>
  </>
)}

          </motion.div>
          </AnimatePresence>

         <div className="flex justify-between items-center mt-12">

  {step>1 &&(
    <motion.button
      whileHover={{scale:1.05}}
      whileTap={{scale:0.95}}
      onClick={prevStep}
      className="
        px-8 py-3
        rounded-xl
        bg-gray-200
        hover:bg-gray-300
        font-medium
        shadow-sm
        transition
      "
    >
      ← Back
    </motion.button>
  )}

  {step<5 ? (
    <motion.button
      whileHover={{scale:1.05}}
      whileTap={{scale:0.95}}
      onClick={nextStep}
      className="
        ml-auto
        px-10 py-3
        rounded-xl
        text-white
        font-semibold
        bg-gradient-to-r
        from-indigo-600
        to-purple-600
        shadow-lg
        hover:shadow-xl
        transition
      "
    >
      Continue →
    </motion.button>
  ) : (
    <motion.button
      whileHover={{scale:1.05}}
      whileTap={{scale:0.95}}
      onClick={handleSubmit}
      disabled={loading}
      className="
        ml-auto
        px-10 py-3
        rounded-xl
        text-white
        font-semibold
        bg-gradient-to-r
        from-green-500
        to-emerald-600
        shadow-lg
        hover:shadow-xl
        transition
      "
    >
      {loading ? "Submitting..." : "Submit Application 🚀"}
    </motion.button>
  )}

</div>

        </div>
      </div>
    </div>
  </div>
  );
}

const Title=({children})=>(
<h2 className="text-3xl font-bold mb-10">{children}</h2>
);

const Grid=({children})=>(
<div className="grid md:grid-cols-2 gap-8">{children}</div>
);

function PremiumInput({icon:Icon,error,...props}){
  return(
    <div>
      <div className="relative group">
        <Icon size={18}
          className="absolute left-4 top-4 text-gray-400 group-focus-within:text-indigo-600"/>
        <input
          {...props}
          className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/80 border border-gray-200 focus:ring-4 focus:ring-indigo-100 outline-none"/>
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}

const PremiumChip = ({label,active,onClick})=>{
  return(
    <div
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm cursor-pointer transition
      ${active
        ?"bg-indigo-600 text-white"
        :"bg-gray-100 hover:bg-gray-200"}`}
    >
      {label}
    </div>
  );
};
const PremiumCard = ({label,active,onClick})=>{
  return(
    <div
      onClick={onClick}
      className={`
        p-6
        rounded-2xl
        cursor-pointer
        border
        transition-all
        ${active
          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl"
          : "bg-white hover:shadow-lg"}
      `}
    >
      {label}
    </div>
  );
};
const ReviewItem = ({label,value})=>(
  <div className="flex justify-between border-b pb-2 text-sm">
    <span className="font-medium">{label}</span>
    <span className="text-gray-600">{value || "-"}</span>
  </div>
);