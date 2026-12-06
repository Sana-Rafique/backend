const mongoose = require("mongoose");
const {Schema,model}=mongoose;
const userSchema=new Schema({
 name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true},
 password:{type:String,required:true,select:false},role:{type:String,enum:["Customer","Provider","Admin"],default:"Customer"},
 walletBalance:{type:Number,default:5000,min:0},providerStatus:{type:String,enum:["NotApplied","Pending","Verified","Rejected"],default:"NotApplied"},
 documents:[String],area:String
},{timestamps:true});
const serviceSchema=new Schema({name:{type:String,required:true},category:{type:String,required:true},description:String,price:{type:Number,required:true},unit:{type:String,default:"starting from"},image:String,active:{type:Boolean,default:true}},{timestamps:true});
const historySchema=new Schema({status:String,changedAt:{type:Date,default:Date.now},changedBy:{type:Schema.Types.ObjectId,ref:"User"},note:String},{_id:false});
const bookingSchema=new Schema({
 trackingNumber:{type:String,unique:true},customer:{type:Schema.Types.ObjectId,ref:"User",required:true},
 provider:{type:Schema.Types.ObjectId,ref:"User"},service:{type:Schema.Types.ObjectId,ref:"Service",required:true},
 scheduledAt:Date,area:String,address:String,notes:String,
 status:{type:String,enum:["Requested","Accepted","On the way","In Progress","Completed","Cancelled"],default:"Requested"},
 amount:Number,statusHistory:[historySchema]
},{timestamps:true});
const paymentSchema=new Schema({booking:{type:Schema.Types.ObjectId,ref:"Booking",required:true},user:{type:Schema.Types.ObjectId,ref:"User",required:true},amount:Number,idempotencyKey:{type:String,required:true,unique:true},status:{type:String,enum:["Paid","Refunded"],default:"Paid"},receiptNumber:String},{timestamps:true});
const notificationSchema=new Schema({user:{type:Schema.Types.ObjectId,ref:"User",required:true},title:String,message:String,read:{type:Boolean,default:false},booking:{type:Schema.Types.ObjectId,ref:"Booking"}},{timestamps:true});
const reviewSchema=new Schema({booking:{type:Schema.Types.ObjectId,ref:"Booking",required:true,unique:true},customer:{type:Schema.Types.ObjectId,ref:"User"},provider:{type:Schema.Types.ObjectId,ref:"User"},rating:{type:Number,min:1,max:5},comment:String},{timestamps:true});
module.exports={User:model("User",userSchema),Service:model("Service",serviceSchema),Booking:model("Booking",bookingSchema),Payment:model("Payment",paymentSchema),Notification:model("Notification",notificationSchema),Review:model("Review",reviewSchema)};