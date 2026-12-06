const router=require("express").Router();const {Notification}=require("../models");const {protect}=require("../middleware/auth");
router.get("/",protect,async(req,res)=>res.json(await Notification.find({user:req.user._id}).sort({createdAt:-1}).limit(50)));
router.patch("/:id/read",protect,async(req,res)=>{const n=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user._id},{read:true},{new:true});if(!n)return res.status(404).json({message:"Notification not found"});res.json(n);});
router.post("/read-all",protect,async(req,res)=>{await Notification.updateMany({user:req.user._id,read:false},{read:true});res.json({message:"All notifications marked as read"});});
module.exports=router;