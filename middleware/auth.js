const jwt=require("jsonwebtoken");
const {User}=require("../models");
async function protect(req,res,next){
 try{const header=req.headers.authorization;if(!header?.startsWith("Bearer "))return res.status(401).json({message:"Login required"});
 const payload=jwt.verify(header.split(" ")[1],process.env.JWT_SECRET);req.user=await User.findById(payload.id);
 if(!req.user)return res.status(401).json({message:"Account not found"});next();
 }catch(e){return res.status(401).json({message:"Invalid or expired token"});}
}
const allow=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:"You do not have permission"});
module.exports={protect,allow};