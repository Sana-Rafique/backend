require("dotenv").config();const bcrypt=require("bcryptjs");const connectDB=require("./config/db");const {User,Service}=require("./models");
(async()=>{try{await connectDB();const password=await bcrypt.hash("Sahulat@123",12);
for(const u of [
{name:"Demo Customer",email:"customer@sahulat.test",role:"Customer"},
{name:"Demo Provider",email:"provider@sahulat.test",role:"Provider",providerStatus:"Verified"},
{name:"Demo Admin",email:"admin@sahulat.test",role:"Admin"}]){
await User.updateOne({email:u.email},{$set:{...u,password,walletBalance:10000}},{upsert:true});}
const list=[
["Deep Home Cleaning","Home Cleaning",2500,"per visit","https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85"],
["Expert Plumbing","Plumbing",1200,"starting from","https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=85"],
["AC Service & Repair","Home Services",1800,"starting from","https://images.unsplash.com/photo-1631545806609-7f7c6c8c3a6b?auto=format&fit=crop&w=900&q=85"],
["Doctor Consultation","Healthcare",2000,"per consultation","https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=85"],
["Maths Home Tutor","Tutoring",1500,"per session","https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=85"],
["Electrician Visit","Electrician",1000,"starting from","https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85"]
];
for(const [name,category,price,unit,image] of list)await Service.updateOne({name},{$set:{name,category,price,unit,image,active:true}},{upsert:true});
console.log("Seed complete. Demo password for all roles: Sahulat@123");process.exit(0);
}catch(e){console.error(e);process.exit(1)}})();