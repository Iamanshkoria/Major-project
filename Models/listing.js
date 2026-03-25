const mongoose=require("mongoose");
const Schema=mongoose.Schema;

const listningSchema=new Schema({

    title:
    {
     type:String,
     required:True,
    },
    Desc:String,
    image:
    {type: String,
        set:(v)=>v===""? "https://unsplash.com/photos/a-telescope-on-a-railing-overlooking-a-body-of-water-hQD_NxnST34":v,    },
    Price:Number,
    location:String,
    country:String

});

const listning=mongoose.model("listning",listningSchema);
module.exports=listning;