const router=require("express").Router();const multer=require("multer");const cloudinary=require("cloudinary").v2;const {User}=require("../models");const {protect,allow}=require("../middleware/auth");
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024},fileFilter:(req,file,cb)=>cb(null,["image/jpeg","image/png","application/pdf"].includes(file.mimetype))});
cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET});
router.post("/apply",protect,allow("Provider"),upload.array("documents",5),async(req,res)=>{try{
 if(!req.files?.length)return res.status(400).json({message:"Upload at least one document"});
 const urls=[];
 for(const file of req.files){if(process.env.CLOUDINARY_CLOUD_NAME){const url=await new Promise((resolve,reject)=>{const stream=cloudinary.uploader.upload_stream({resource_type:"auto",folder:"sahulat/providers"},(err,result)=>err?reject(err):resolve(result.secure_url));stream.end(file.buffer)});urls.push(url);}else urls.push(`local-upload-not-configured:${file.originalname}`);}
 req.user.documents=urls;req.user.providerStatus="Pending";await req.user.save();res.json({message:"Application submitted for admin review",providerStatus:req.user.providerStatus,documents:urls});
 }catch(e){res.status(500).json({message:"Upload failed. Configure Cloudinary first."});}});
router.get("/applications",protect,allow("Admin"),async(req,res)=>res.json(await User.find({role:"Provider",providerStatus:"Pending"}).select("name email documents providerStatus createdAt")));
router.patch("/:id/review",protect,allow("Admin"),async(req,res)=>{const {decision}=req.body;if(!["Verified","Rejected"].includes(decision))return res.status(400).json({message:"Decision must be Verified or Rejected"});const u=await User.findOneAndUpdate({_id:req.params.id,role:"Provider"},{providerStatus:decision},{new:true}).select("name email providerStatus");if(!u)return res.status(404).json({message:"Provider not found"});res.json(u);});
module.exports=router;