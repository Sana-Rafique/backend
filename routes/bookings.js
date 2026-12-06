const router=require("express").Router();const mongoose=require("mongoose");const {Booking,Service,User}=require("../models");const {protect,allow}=require("../middleware/auth");const {notify}=require("../utils");
const statuses=["Requested","Accepted","On the way","In Progress","Completed","Cancelled"];
router.post("/",protect,allow("Customer"),async(req,res)=>{try{
 const {serviceId,scheduledAt,area,address,notes}=req.body;const service=await Service.findById(serviceId);
 if(!service||!service.active)return res.status(404).json({message:"Service unavailable"});
 if(!scheduledAt||!area||!address)return res.status(400).json({message:"Date, area and address are required"});
 const count=await Booking.countDocuments();const trackingNumber=`SH-${new Date().getFullYear()}-${String(count+1).padStart(4,"0")}`;
 const booking=await Booking.create({trackingNumber,customer:req.user._id,service:service._id,scheduledAt,area,address,notes,amount:service.price,statusHistory:[{status:"Requested",changedBy:req.user._id,note:"Booking requested"}]});
 const providers=await User.find({role:"Provider",providerStatus:"Verified"}).select("_id");
 await Promise.all(providers.map(p=>notify(req.app.get("io"),p._id,"New service request",`${service.name} request in ${area}`,booking._id)));
 res.status(201).json(await booking.populate("service customer","name email category price"));
 }catch(e){res.status(500).json({message:"Could not create booking"});}});
router.get("/mine",protect,async(req,res)=>{let q={};if(req.user.role==="Customer")q.customer=req.user._id;else if(req.user.role==="Provider")q.provider=req.user._id;res.json(await Booking.find(q).populate("service","name category price").populate("customer","name email").populate("provider","name").sort({createdAt:-1}));});
router.patch("/:id/status",protect,async(req,res)=>{try{
 const {status,note=""}=req.body;if(!statuses.includes(status))return res.status(400).json({message:"Invalid status"});
 const b=await Booking.findById(req.params.id);if(!b)return res.status(404).json({message:"Booking not found"});
 const owner=b.customer.equals(req.user._id)||b.provider?.equals(req.user._id);if(req.user.role!=="Admin"&&!owner)return res.status(403).json({message:"Not your booking"});
 const allowed={Requested:["Accepted","Cancelled"],Accepted:["On the way","Cancelled"],"On the way":["In Progress","Cancelled"],"In Progress":["Completed"]};
 if(req.user.role!=="Admin"&&!(allowed[b.status]||[]).includes(status))return res.status(400).json({message:"This status transition is not allowed"});
 if(req.user.role==="Provider"&&!b.provider)b.provider=req.user._id;
 b.status=status;b.statusHistory.push({status,changedBy:req.user._id,note});await b.save();
 const io=req.app.get("io");io.to(String(b.customer)).emit("booking:updated",b);if(b.provider)io.to(String(b.provider)).emit("booking:updated",b);
 await notify(io,b.customer,"Booking update",`${b.trackingNumber} is now ${status}`,b._id);
 res.json(await b.populate("service customer provider","name email category price"));
 }catch(e){res.status(500).json({message:"Could not update booking"});}});
router.get("/track/:trackingNumber",async(req,res)=>{const b=await Booking.findOne({trackingNumber:req.params.trackingNumber}).populate("service","name category").select("trackingNumber status statusHistory service createdAt");if(!b)return res.status(404).json({message:"Tracking number not found"});res.json(b);});
module.exports=router;