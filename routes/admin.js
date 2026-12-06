const router=require("express").Router();const {Booking,Payment,Service,User}=require("../models");const {protect,allow}=require("../middleware/auth");
router.get("/overview",protect,allow("Admin"),async(req,res)=>{const [totalBookings,users,providers,payments,statuses,categories,areas]=await Promise.all([
 Booking.countDocuments(),User.countDocuments({role:"Customer"}),User.countDocuments({role:"Provider"}),Payment.aggregate([{$match:{status:"Paid"}},{$group:{_id:null,total:{$sum:"$amount"}}}]),
 Booking.aggregate([{$group:{_id:"$status",count:{$sum:1}}}]),
 Booking.aggregate([{$lookup:{from:"services",localField:"service",foreignField:"_id",as:"service"}},{$unwind:"$service"},{$group:{_id:"$service.category",count:{$sum:1}}}]),
 Booking.aggregate([{$group:{_id:"$area",count:{$sum:1}}},{$sort:{count:-1}},{$limit:10}])
]);res.json({totalBookings,customers:users,providers,revenue:payments[0]?.total||0,statuses,categories,areas});});
router.get("/bookings",protect,allow("Admin"),async(req,res)=>{const q={};if(req.query.status)q.status=req.query.status;if(req.query.area)q.area=new RegExp(req.query.area,"i");res.json(await Booking.find(q).populate("customer","name email").populate("service","name category").sort({createdAt:-1}).limit(200));});
router.get("/report.csv",protect,allow("Admin"),async(req,res)=>{const rows=await Booking.find().populate("service","name").populate("customer","name email");const esc=v=>`"${String(v??"").replaceAll('"','""')}"`;const csv=["Tracking,Customer,Email,Service,Area,Status,Amount",...rows.map(b=>[b.trackingNumber,b.customer?.name,b.customer?.email,b.service?.name,b.area,b.status,b.amount].map(esc).join(","))].join("\\n");res.header("Content-Type","text/csv");res.attachment("sahulat-bookings.csv").send(csv);});
module.exports=router;