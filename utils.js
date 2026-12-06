const {Notification}=require("./models");
async function notify(io,userId,title,message,booking){
 const n=await Notification.create({user:userId,title,message,booking});
 io.to(String(userId)).emit("notification:new",n);
 return n;
}
function safeUser(u){return {_id:u._id,name:u.name,email:u.email,role:u.role,providerStatus:u.providerStatus,walletBalance:u.walletBalance};}
module.exports={notify,safeUser};