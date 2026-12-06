const router=require("express").Router();const mongoose=require("mongoose");const {User,Booking,Payment}=require("../models");const {protect}=require("../middleware/auth");
router.get("/",protect,async(req,res)=>res.json({balance:req.user.walletBalance}));
router.post("/pay/:bookingId",protect,async(req,res)=>{const key=req.headers["idempotency-key"];if(!key)return res.status(400).json({message:"Idempotency-Key header required"});
 const session=await mongoose.startSession();try{let result;await session.withTransaction(async()=>{
 const old=await Payment.findOne({idempotencyKey:key}).session(session);if(old){result={payment:old,reused:true};return;}
 const booking=await Booking.findById(req.params.bookingId).session(session);if(!booking)return res.status(404).json({message:"Booking not found"});
 if(!booking.customer.equals(req.user._id))return res.status(403).json({message:"Not your booking"});
 if(booking.status==="Cancelled")return res.status(400).json({message:"Cancelled booking cannot be paid"});
 const user=await User.findById(req.user._id).session(session);if(user.walletBalance<booking.amount)return res.status(400).json({message:"Insufficient wallet balance"});
 user.walletBalance-=booking.amount;await user.save({session});
 const [payment]=await Payment.create([{booking:booking._id,user:user._id,amount:booking.amount,idempotencyKey:key,receiptNumber:`RCP-${Date.now()}`}],{session});result={payment,reused:false};
 });res.json(result);
 }catch(e){if(e.code===11000){const p=await Payment.findOne({idempotencyKey:key});return res.json({payment:p,reused:true});}res.status(500).json({message:"Payment failed"});}finally{session.endSession();}});
router.get("/receipt/:bookingId",protect,async(req,res)=>{const b=await Booking.findById(req.params.bookingId).populate("service","name");if(!b)return res.status(404).json({message:"Booking not found"});if(req.user.role!=="Admin"&&!b.customer.equals(req.user._id))return res.status(403).json({message:"Not your receipt"});const p=await Payment.findOne({booking:b._id});res.json({booking:b,payment:p});});
module.exports=router;