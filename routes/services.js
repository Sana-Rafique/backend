const router=require("express").Router();const {Service}=require("../models");const {protect,allow}=require("../middleware/auth");
router.get("/",async(req,res)=>{const q={active:true};if(req.query.category)q.category=new RegExp(req.query.category,"i");res.json(await Service.find(q).sort({createdAt:-1}));});
router.post("/",protect,allow("Admin"),async(req,res)=>{const s=await Service.create(req.body);res.status(201).json(s);});
router.patch("/:id",protect,allow("Admin"),async(req,res)=>{const s=await Service.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!s)return res.status(404).json({message:"Service not found"});res.json(s);});
module.exports=router;