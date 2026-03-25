const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./Models/listing.js");
const path = require("path");

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// MongoDB connect
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
    await mongoose.connect(MONGO_URL);
}

main()
    .then(() => console.log("Connected to DB"))
    .catch(err => console.log(err));

// ROUTE
app.get("/listing", async (req, res) => {
    const alllisting = await Listing.find({});
    res.render("listing/index", { alllisting });
});

app.get("/listing/:id",async(req,res)=>{
    let {id}=req.params;
    const listing= await Listing.findById(id);
    res.render("listing/show.ejs",{listing});

})

// server start
app.listen(8080, () => {
    console.log("Server running on port 8080");
});
