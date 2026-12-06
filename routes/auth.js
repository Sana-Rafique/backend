const router=require("express").Router();const bcrypt=require("bcryptjs");const jwt=require("jsonwebtoken");
const {User}=require("../models");const {safeUser}=require("../utils");const {protect}=require("../middleware/auth");
router.post("/register",async(req,res)=>{try{
 const {name,email,password,role="Customer",inviteCode}=req.body;
 if(!name||!email||!password||password.length<6)return res.status(400).json({message:"Name, valid email and password (6+ characters) are required"});
 if(!["Customer","Provider","Admin"].includes(role))return res.status(400).json({message:"Invalid role"});
 if(role==="Admin"&&inviteCode!==process.env.ADMIN_INVITE_CODE)return res.status(403).json({message:"Invalid admin invite code"});
 const exists=await User.findOne({email});if(exists)return res.status(409).json({message:"Email already registered"});
 const hash=await bcrypt.hash(password,12);const user=await User.create({name,email,password:hash,role});
 const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||"7d"});
 res.status(201).json({token,user:safeUser(user)});
 }catch(e){res.status(500).json({message:"Registration failed"});}});
router.post("/login",async(req,res)=>{try{const user=await User.findOne({email:req.body.email}).select("+password");if(!user||!await bcrypt.compare(req.body.password||"",user.password))return res.status(401).json({message:"Incorrect email or password"});
 const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||"7d"});res.json({token,user:safeUser(user)});
 }catch(e){res.status(500).json({message:"Login failed"});}});
router.get("/me",protect,(req,res)=>res.json(safeUser(req.user)));
module.exports=router;